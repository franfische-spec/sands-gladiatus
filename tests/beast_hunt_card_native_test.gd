extends SceneTree

const CARD = preload("res://scripts/beast_hunt_card.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var weather := {"id": "clear", "name": "Clear", "combat": {"all": {"slip": 0.0, "evasion": 0.0}, "beast": {"slip": 0.0, "evasion": 0.0}}}
	var card := CARD.create_card("native-card-test", "fighter-1", "Test Murmillo", 123456, "rome", 1.0, weather, [
		{"id": "syrian-wolf", "hp": 28},
		{"id": "numidian-lion", "hp": 36},
		{"id": "old-lion", "hp": 46}
	], 12, 4)
	if card.is_empty() or str(card.get("status", "")) != "accepted":
		failures.append("A new three-stage card must begin in the accepted state.")
	if card.get("stageProfiles", []).size() != 3 or str(card.get("stageProfiles", [])[2].get("id", "")) != "old-lion":
		failures.append("The accepted card must retain all three fixed beast snapshots in order.")
	var bad := CARD.create_card("", "fighter-1", "Test", 1, "rome", 1.0, weather, [], 1, 1)
	if not bad.is_empty():
		failures.append("A card without a stable ID must be rejected.")

	var first := CARD.start_stage(card)
	if not bool(first.get("ok", false)) or int(first.get("seed", 0)) != 123456 + 104729:
		failures.append("The first bout must receive a deterministic stage seed.")
	card = first.get("card", {})
	var order := CARD.record_order(card, 1.25, "fighter-1", "guard", "beast:syrian-wolf")
	if not bool(order.get("ok", false)) or order.get("card", {}).get("orderLog", []).size() != 1:
		failures.append("A valid manual order must be recorded in the active card.")
	card = order.get("card", {})
	var checkpoint := CARD.checkpoint_bout(card, {"elapsed": 2.0, "phase": "combat"}, 987654)
	if not bool(checkpoint.get("ok", false)) or int(checkpoint.get("card", {}).get("currentRngState", 0)) != 987654:
		failures.append("A bout checkpoint must persist the battle snapshot and RNG state.")
	card = checkpoint.get("card", {})
	var encoded := JSON.stringify(card)
	var parsed: Variant = JSON.parse_string(encoded)
	if not parsed is Dictionary or int(parsed.get("currentRngState", 0)) != 987654 or float(parsed.get("currentBattle", {}).get("elapsed", 0.0)) != 2.0:
		failures.append("A persisted in-progress card must survive a JSON save/load round trip.")
	var settled := CARD.settle_stage(card, "players_win", 18, "native-card-test:1")
	if not bool(settled.get("ok", false)) or str(settled.get("status", "")) != "intermission":
		failures.append("A successful non-final bout must enter intermission.")
	card = settled.get("card", {})
	var duplicate := CARD.settle_stage(card, "players_win", 18, "native-card-test:1")
	if bool(duplicate.get("ok", true)) or str(duplicate.get("reason", "")) != "bout-not-active":
		failures.append("A settled stage must not be settled twice.")
	var recoveryLog := CARD.record_recovery(card, "standard", {"hp": 20})
	if not bool(recoveryLog.get("ok", false)) or recoveryLog.get("card", {}).get("recoveryLog", []).size() != 1:
		failures.append("Intermission recovery choices must be persisted in the card record.")
	var post_victory_hp := CARD.post_victory_hp(10, 40)
	var recovery0: Dictionary = CARD.between_stage_hp(post_victory_hp, 40, 0)
	var recovery2: Dictionary = CARD.between_stage_hp(post_victory_hp, 40, 2)
	var recovery9: Dictionary = CARD.between_stage_hp(post_victory_hp, 40, 9)
	if post_victory_hp != 14 or int(recovery0.get("hp", 0)) != 20 or int(recovery2.get("hp", 0)) != 24 or int(recovery9.get("hp", 0)) != 34:
		failures.append("Stage victory must heal +4 HP, then apply legacy 15%/Medicus recovery before the next bout.")
	if not CARD.forfeit(card).get("ok", false):
		failures.append("A player must be able to forfeit during intermission.")
	var advanced := CARD.advance_stage(card)
	if not bool(advanced.get("ok", false)) or int(advanced.get("stageIndex", -1)) != 1:
		failures.append("Intermission must advance to the next fixed stage.")
	card = advanced.get("card", {})
	var second := CARD.start_stage(card)
	if not bool(second.get("ok", false)) or int(second.get("seed", 0)) != 123456 + 2 * 104729:
		failures.append("The second stage must have its own deterministic seed.")
	card = second.get("card", {})
	var lost := CARD.settle_stage(card, "enemies_win", 0, "native-card-test:2")
	if not bool(lost.get("ok", false)) or str(lost.get("status", "")) != "failed":
		failures.append("A failed second stage must end the card without completion settlement.")
	var win2 := CARD.create_card("native-card-final", "fighter-2", "Test", 654321, "rome", 1.0, weather, [
		{"id": "syrian-wolf", "hp": 28},
		{"id": "numidian-lion", "hp": 36},
		{"id": "old-lion", "hp": 46}
	], 12, 4)
	for stage in range(3):
		var started := CARD.start_stage(win2)
		win2 = started.get("card", {})
		var result := CARD.settle_stage(win2, "players_win", 30, "native-card-final:%d" % (stage + 1))
		win2 = result.get("card", {})
		if stage < 2:
			win2 = CARD.advance_stage(win2).get("card", {})
	if str(win2.get("status", "")) != "completed" or win2.get("stageResults", []).size() != 3:
		failures.append("Three successful bouts must complete exactly one card.")
	var rewards := CARD.completion_reward(1.0)
	if int(rewards.get("denarii", 0)) != 85 or int(rewards.get("renown", 0)) != 53:
		failures.append("The final purse and completion renown must preserve legacy multipliers.")
	var rng_a := RandomNumberGenerator.new()
	rng_a.seed = 112233
	rng_a.randf()
	var saved_rng_state := rng_a.state
	var expected_next := rng_a.randf()
	var rng_b := RandomNumberGenerator.new()
	rng_b.state = saved_rng_state
	if not is_equal_approx(rng_b.randf(), expected_next):
		failures.append("Restoring the saved Godot RNG state must resume the same random sequence.")
	var old_save := CARD.normalize({})
	if not old_save.is_empty():
		failures.append("A historical save without a card must normalize to no active card.")
	if failures.is_empty():
		print("BEAST HUNT CARD NATIVE TESTS PASSED: stages=3 idempotent=true seeded=true saveResume=true recovery=true forfeit=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
