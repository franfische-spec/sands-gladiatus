extends RefCounted
class_name RivalSimulation

const RECRUITS := [
	{"name": "Aulus Celer", "classId": "murmillo"},
	{"name": "Sura Quickstep", "classId": "dimachaerus"},
	{"name": "Titus Naso", "classId": "secutor"},
	{"name": "Livia of Nola", "classId": "retiarius"},
	{"name": "Dama the Bold", "classId": "pugilist"},
	{"name": "Gnaeus Longspear", "classId": "hoplomachus"}
]

func advance_week(saved: Dictionary, base_state: Dictionary, week: int, year: int, player_renown: int) -> Dictionary:
	var safe_week := maxi(1, week)
	var safe_year := maxi(1, year)
	var week_key := "%d-%d" % [safe_year, safe_week]
	var next: Dictionary = _normalize(saved, base_state, safe_week, safe_year, player_renown)
	if str(next.get("lastSimulatedWeekKey", "")) == week_key:
		return {"state": next, "advanced": false, "events": []}
	var events: Array = []
	var saved_history = next.get("history", [])
	if not (saved_history is Array):
		next["history"] = []
	var houses: Array = next.get("houses", [])
	for house_index in range(houses.size()):
		var house: Dictionary = houses[house_index]
		var seed_value := _rival_week_seed(week_key, str(house.get("id", "")))
		var action := seed_value % 6
		var roster: Array = house.get("roster", [])
		var income := 9 + roster.size() * 2 + int(floor(float(house.get("renown", 0)) / 120.0))
		var upkeep := 6 + roster.size() * 2 + int(house.get("staff", 0))
		house["denarii"] = maxi(0, int(house.get("denarii", 0)) + income - upkeep)
		for fighter_index in range(roster.size()):
			var fighter: Dictionary = roster[fighter_index]
			if int(fighter.get("injuredWeeks", 0)) > 0:
				fighter["injuredWeeks"] = int(fighter.get("injuredWeeks", 0)) - 1
				fighter["hp"] = mini(int(fighter.get("maxHp", 1)), int(fighter.get("hp", 0)) + maxi(1, int(ceil(float(fighter.get("maxHp", 1)) * 0.18))))
			elif (seed_value + str(fighter.get("id", "")).length()) % 3 == 0:
				var xp := int(fighter.get("xp", 0)) + 8
				var level := int(fighter.get("level", 1))
				if xp >= 100 and level < 30:
					xp -= 100
					level += 1
					fighter["maxHp"] = int(fighter.get("maxHp", 40)) + 3
					fighter["hp"] = mini(int(fighter.get("maxHp", 1)), int(fighter.get("hp", 0)) + 3)
				fighter["xp"] = xp
				fighter["level"] = level
			roster[fighter_index] = fighter
		var text_value := ""
		match action:
			0:
				var winner_index := posmod(seed_value, maxi(1, roster.size()))
				house["wins"] = int(house.get("wins", 0)) + 1
				house["renown"] = int(house.get("renown", 0)) + 3
				house["denarii"] = int(house.get("denarii", 0)) + 14
				house["morale"] = mini(100, int(house.get("morale", 0)) + 3)
				if not roster.is_empty():
					roster[winner_index]["wins"] = int(roster[winner_index].get("wins", 0)) + 1
				text_value = str(house.get("name", "A rival house")) + " won a public bout and drew fresh patrons to its gates."
			1:
				house["renown"] = int(house.get("renown", 0)) + 1
				house["morale"] = mini(100, int(house.get("morale", 0)) + 2)
				text_value = str(house.get("name", "A rival house")) + " held an intensive training week and sharpened its fighting line."
			2:
				house["denarii"] = int(house.get("denarii", 0)) + 12
				house["renown"] = int(house.get("renown", 0)) + 2
				text_value = str(house.get("name", "A rival house")) + " secured a sponsor and strengthened its standing with local patrons."
			3:
				var loser_index := posmod(seed_value, maxi(1, roster.size()))
				house["losses"] = int(house.get("losses", 0)) + 1
				house["morale"] = maxi(0, int(house.get("morale", 0)) - 4)
				if not roster.is_empty():
					var injured: Dictionary = roster[loser_index]
					injured["losses"] = int(injured.get("losses", 0)) + 1
					injured["injuredWeeks"] = maxi(int(injured.get("injuredWeeks", 0)), 1)
					injured["hp"] = maxi(1, int(floor(float(injured.get("maxHp", 1)) * 0.55)))
					roster[loser_index] = injured
				text_value = str(house.get("name", "A rival house")) + " suffered a costly arena setback and must nurse an injured gladiator."
			4:
				house["denarii"] = maxi(0, int(house.get("denarii", 0)) - 16)
				house["morale"] = maxi(0, int(house.get("morale", 0)) - 2)
				text_value = str(house.get("name", "A rival house")) + " faced a difficult supply bill and postponed a planned improvement."
			5:
				var recruit_index: int = int(posmod(seed_value, RECRUITS.size()))
				var recruit: Dictionary = RECRUITS[recruit_index]
				if roster.size() < 7 and int(house.get("denarii", 0)) >= 24:
					house["denarii"] = int(house.get("denarii", 0)) - 24
					var recruit_id := str(house.get("id", "rival")) + "-recruit-" + week_key.replace("-", "_")
					var already_exists := false
					for existing in roster:
						if str(existing.get("id", "")) == recruit_id:
							already_exists = true
							break
					if not already_exists:
						roster.append({
							"id": recruit_id, "name": str(recruit.get("name", "New recruit")),
							"classId": str(recruit.get("classId", "murmillo")), "level": 1,
							"strength": 4 + seed_value % 3, "technique": 4 + (seed_value >> 3) % 3,
							"defense": 3 + (seed_value >> 6) % 3,
							"maxHp": 44, "hp": 44, "xp": 0, "injuredWeeks": 0, "wins": 0, "losses": 0
						})
				text_value = str(house.get("name", "A rival house")) + " signed a new prospect to deepen its roster."
		house["roster"] = roster
		var required_renown := int(house.get("requiredRenown", 0))
		house["unlocked"] = player_renown >= required_renown
		house["lastAction"] = text_value
		var history: Array = house.get("history", [])
		history.push_front(text_value)
		while history.size() > 8:
			history.pop_back()
		house["history"] = history
		houses[house_index] = house
		events.append({"weekKey": week_key, "houseId": str(house.get("id", "")), "text": text_value})
	next["houses"] = houses
	next["lastSimulatedWeekKey"] = week_key
	var total_history: Array = []
	total_history.append_array(events)
	var previous_history = next.get("history", [])
	if previous_history is Array:
		total_history.append_array(previous_history)
	while total_history.size() > 24:
		total_history.pop_back()
	next["history"] = total_history
	return {"state": next, "advanced": true, "events": events}

func apply_free_for_all_result(saved: Dictionary, battle: Dictionary) -> Dictionary:
	if not bool(battle.get("freeForAll", false)):
		return {"ok": false, "reason": "not-free-for-all"}
	var next: Dictionary = saved.duplicate(true)
	var houses: Array = next.get("houses", [])
	var actors: Array = battle.get("allActors", [])
	var winner_id := str(battle.get("winnerFactionId", ""))
	var is_draw := str(battle.get("outcome", "")) == "draw"
	if winner_id.is_empty() and not is_draw:
		return {"ok": false, "reason": "missing-winner"}
	var events: Array[String] = []
	for house_index in range(houses.size()):
		var house: Dictionary = houses[house_index]
		var house_id := str(house.get("id", ""))
		if house_id.is_empty() or house_id == "ludus":
			continue
		var roster: Array = house.get("roster", [])
		var participated := false
		for actor in actors:
			if str(actor.get("factionId", "")) != house_id:
				continue
			var source_fighter_id := str(actor.get("sourceFighterId", ""))
			if source_fighter_id.is_empty():
				continue
			for fighter_index in range(roster.size()):
				var fighter: Dictionary = roster[fighter_index]
				if str(fighter.get("id", "")) != source_fighter_id:
					continue
				participated = true
				var max_hp := maxi(1, int(fighter.get("maxHp", actor.get("maxHp", 1))))
				var remaining_hp := clampi(int(actor.get("hp", 0)), 0, max_hp)
				fighter["hp"] = remaining_hp
				if remaining_hp <= 0:
					fighter["injuredWeeks"] = maxi(2, int(fighter.get("injuredWeeks", 0)))
				else:
					fighter["injuredWeeks"] = 0
				if not winner_id.is_empty() and house_id == winner_id:
					fighter["wins"] = int(fighter.get("wins", 0)) + 1
				else:
					fighter["losses"] = int(fighter.get("losses", 0)) + 1
				roster[fighter_index] = fighter
				break
		if not participated:
			continue
		house["roster"] = roster
		var house_won := not winner_id.is_empty() and house_id == winner_id
		if house_won:
			house["wins"] = int(house.get("wins", 0)) + 1
			house["renown"] = mini(1000000, int(house.get("renown", 0)) + 3)
			house["denarii"] = mini(1000000, int(house.get("denarii", 0)) + 18)
			house["morale"] = mini(100, int(house.get("morale", 0)) + 2)
			house["lastAction"] = "%s won the Grand Crucible and drew new patrons to its gates." % str(house.get("name", "A rival house"))
			events.append(str(house["lastAction"]))
		else:
			house["losses"] = int(house.get("losses", 0)) + 1
			house["morale"] = maxi(0, int(house.get("morale", 0)) - 3)
			house["lastAction"] = "%s was eliminated from the Grand Crucible and must tend its wounded." % str(house.get("name", "A rival house"))
			events.append(str(house["lastAction"]))
		var history: Array = house.get("history", [])
		history.push_front(str(house.get("lastAction", "")))
		while history.size() > 8:
			history.pop_back()
		house["history"] = history
		houses[house_index] = house
	next["houses"] = houses
	var week_key := str(next.get("lastSimulatedWeekKey", ""))
	var week_parts := week_key.split("-")
	var completed_week := int(week_parts[1]) if week_parts.size() > 1 and str(week_parts[1]).is_valid_int() else 1
	next["lastGrandCrucible"] = {
		"winnerFactionId": winner_id if not winner_id.is_empty() else "draw",
		"completedAtWeek": completed_week
	}
	return {"ok": true, "state": next, "events": events}

func _normalize(saved: Dictionary, base_state: Dictionary, week: int, year: int, player_renown: int) -> Dictionary:
	var next: Dictionary = base_state.duplicate(true) if saved.is_empty() else saved.duplicate(true)
	var saved_houses = next.get("houses", [])
	if not (saved_houses is Array) or saved_houses.is_empty():
		next = base_state.duplicate(true)
	var houses: Array = next.get("houses", [])
	for index in range(houses.size()):
		var house: Dictionary = houses[index]
		var roster: Array = house.get("roster", [])
		for fighter_index in range(roster.size()):
			var fighter: Dictionary = roster[fighter_index]
			fighter["level"] = clampi(int(fighter.get("level", 1)), 1, 30)
			fighter["maxHp"] = clampi(int(fighter.get("maxHp", 40)), 1, 250)
			fighter["hp"] = clampi(int(fighter.get("hp", fighter["maxHp"])), 0, int(fighter["maxHp"]))
			fighter["xp"] = clampi(int(fighter.get("xp", 0)), 0, 99)
			fighter["injuredWeeks"] = clampi(int(fighter.get("injuredWeeks", 0)), 0, 8)
			roster[fighter_index] = fighter
		house["roster"] = roster
		house["denarii"] = clampi(int(house.get("denarii", 0)), 0, 1000000)
		house["renown"] = clampi(int(house.get("renown", 0)), 0, 1000000)
		house["morale"] = clampi(int(house.get("morale", 0)), 0, 100)
		house["relationship"] = clampi(int(house.get("relationship", -4)), -100, 100)
		house["respect"] = clampi(int(house.get("respect", 0)), -100, 100)
		house["rivalry"] = clampi(int(house.get("rivalry", 0)), 0, 100)
		house["staff"] = clampi(int(house.get("staff", 0)), 0, 12)
		house["roster"] = roster
		houses[index] = house
	next["houses"] = houses
	return next

func _rival_week_seed(week_key: String, house_id: String) -> int:
	var value := week_key + ":" + house_id
	var hash_value: int = 2166136261
	for index in range(value.length()):
		hash_value = ((hash_value ^ value.unicode_at(index)) * 16777619) & 0xffffffff
	return hash_value & 0xffffffff
