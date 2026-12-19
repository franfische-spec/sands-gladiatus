extends SceneTree

const BEAST_RULES = preload("res://scripts/beast_combat_rules.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var wolf := {"id": "mitigation-wolf", "actorKind": "beast", "beast": true, "strength": 6}

	# This fixed roll fraction makes the old 5 -> 6 defense dead zone visible.
	var damage_at_five := BEAST_RULES.incoming_damage(wolf, 5, false, 3.5)
	var damage_at_six := BEAST_RULES.incoming_damage(wolf, 6, false, 3.5)
	if damage_at_five != 7 or damage_at_six != 6:
		failures.append("Defense 5 -> 6 must cross the former floor breakpoint for a fixed 0.5 roll fraction.")

	var fractions := [0.0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.999]
	for fraction in fractions:
		for guarding in [false, true]:
			var previous_damage := 100000
			for defense in range(0, 21):
				var damage := BEAST_RULES.incoming_damage(wolf, defense, guarding, 3.0 + fraction, 2, 6.0)
				if damage > previous_damage:
					failures.append("Beast damage must be monotonic as defense rises (fraction=%s, guarding=%s, defense=%d)." % [fraction, guarding, defense])
					break
				previous_damage = damage
	if failures.is_empty():
		pass

	# 2,000 stratified samples give a deterministic estimate of the exact 65% expectation.
	for defense in range(0, 21):
		var effective_total := 0.0
		for sample in range(2000):
			var fraction := (float(sample) + 0.5) / 2000.0
			effective_total += float(BEAST_RULES.effective_beast_defense(defense, fraction))
		var mean_effective := effective_total / 2000.0
		if absf(mean_effective - float(defense) * 0.65) > 0.001:
			failures.append("Stochastic rounding must preserve 65%% expected mitigation at defense %d (got %.5f)." % [defense, mean_effective])

	if BEAST_RULES.incoming_damage(wolf, 30, false, 3.9) != 1:
		failures.append("The minimum-one damage floor must still threaten even very high-defense fighters.")
	if BEAST_RULES.incoming_damage({"actorKind": "gladiator"}, 5, false, 3.5) != 0:
		failures.append("Beast-only mitigation must not resolve damage for ordinary gladiator targets.")
	if BEAST_RULES.effective_beast_defense(5, -1.0) != 3 or BEAST_RULES.effective_beast_defense(5, 2.0) != 4:
		failures.append("The stochastic defense fraction must be safely bounded to [0, 1).")

	if failures.is_empty():
		print("BEAST DEFENSE MITIGATION NATIVE TESTS PASSED: breakpoint=true monotonic=true expected65=true samples=2000")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
