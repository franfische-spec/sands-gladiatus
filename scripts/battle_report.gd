extends RefCounted
class_name BattleReport

# Read-only summary of a finished bout. It never changes combat or campaign state:
# watched and skipped fights share the same simulator and result pipeline.

static func snapshot(state: Dictionary) -> Dictionary:
	var fighters: Dictionary = {}
	for fighter in state.get("roster", []):
		if not fighter is Dictionary:
			continue
		fighters[str(fighter.get("id", ""))] = {
			"hp": int(fighter.get("hp", fighter.get("maxHp", 1))),
			"level": int(fighter.get("level", 1))
		}
	return {
		"denarii": int(state.get("denarii", 0)),
		"renown": int(state.get("renown", 0)),
		"morale": int(state.get("morale", 50)),
		"fighters": fighters
	}

static func build(battle: Dictionary, before: Dictionary, state: Dictionary, rival_events: Array = []) -> Dictionary:
	var after := snapshot(state)
	var fighters: Array = []
	for actor in battle.get("players", []):
		if not actor is Dictionary:
			continue
		var id := str(actor.get("id", ""))
		var old: Dictionary = before.get("fighters", {}).get(id, {})
		var now: Dictionary = after.get("fighters", {}).get(id, {})
		var hp_before := int(old.get("hp", actor.get("maxHp", 1)))
		var hp_after := maxi(0, int(actor.get("hp", 0)))
		var condition := "DOWN" if hp_after == 0 else "WOUNDED" if hp_after < hp_before else "UNHURT"
		fighters.append({
			"id": id,
			"name": str(actor.get("name", "Gladiator")),
			"hpBefore": hp_before,
			"hpAfter": hp_after,
			"maxHp": int(actor.get("maxHp", 1)),
			"condition": condition,
			"levelsGained": maxi(0, int(now.get("level", 1)) - int(old.get("level", 1)))
		})
	var opponents_down := 0
	for actor in battle.get("enemies", []):
		if int(actor.get("hp", 0)) <= 0:
			opponents_down += 1
	return {
		"outcome": str(battle.get("outcome", "ongoing")),
		"formatId": str(battle.get("formatId", "duel")),
		"duration": float(battle.get("elapsed", 0.0)),
		"fighters": fighters,
		"opponentsDown": opponents_down,
		"opponentsTotal": battle.get("enemies", []).size(),
		"denarii": int(after["denarii"]) - int(before.get("denarii", 0)),
		"renown": int(after["renown"]) - int(before.get("renown", 0)),
		"morale": int(after["morale"]) - int(before.get("morale", 50)),
		"falls": battle.get("falls", []).duplicate(),
		"rivalEvents": rival_events.duplicate()
	}

static func title(report: Dictionary) -> String:
	match str(report.get("outcome", "")):
		"players_win":
			return "VICTORY"
		"draw":
			return "DRAW"
		_:
			return "DEFEAT"

static func body(report: Dictionary) -> String:
	var lines := PackedStringArray()
	var format_id := str(report.get("formatId", "duel")).replace("_", " ").to_upper()
	lines.append("%s - %.1f seconds on the sand - %d of %d opponents down" % [
		format_id,
		float(report.get("duration", 0.0)), int(report.get("opponentsDown", 0)), int(report.get("opponentsTotal", 0))
	])
	lines.append("")
	lines.append("YOUR GLADIATORS")
	for fighter in report.get("fighters", []):
		var line := "%s · %s · HP %d → %d / %d" % [
			fighter["name"], fighter["condition"], fighter["hpBefore"], fighter["hpAfter"], fighter["maxHp"]
		]
		if int(fighter["levelsGained"]) > 0:
			line += " · LEVEL UP"
		lines.append(line)
	lines.append("")
	lines.append("HOUSE · %+d denarii · %+d renown · %+d morale" % [
		int(report.get("denarii", 0)), int(report.get("renown", 0)), int(report.get("morale", 0))
	])
	var falls: Array = report.get("falls", [])
	if not falls.is_empty():
		lines.append("")
		lines.append("FALLS")
		for fall_text in falls:
			lines.append(str(fall_text))
	for event_text in report.get("rivalEvents", []):
		lines.append(str(event_text))
	return "\n".join(lines)
