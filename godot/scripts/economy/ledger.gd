extends RefCounted

const MAX_HISTORY := 256

static var _history: Array[Dictionary] = []
static var _next_id := 1

func earn(amount: int, reason: String = "") -> bool:
	if amount <= 0:
		return false
	var previous_balance: int = GameState.cash
	if not GameState.earn(amount, reason):
		return false
	record_transaction("earn", amount, GameState.cash - previous_balance, reason)
	return true

func spend(amount: int, reason: String = "") -> bool:
	if amount <= 0:
		return false
	var previous_balance: int = GameState.cash
	if not GameState.spend(amount, reason):
		return false
	record_transaction("spend", amount, GameState.cash - previous_balance, reason)
	return true

func record_transaction(action: String, amount: int, delta: int, reason: String = "", details: Dictionary = {}) -> Dictionary:
	if action.strip_edges().is_empty() or amount <= 0 or delta == 0 or absi(delta) != amount:
		return {}
	var entry := details.duplicate(true)
	entry["transaction_id"] = _next_id
	entry["action"] = action
	entry["amount"] = amount
	entry["delta"] = delta
	entry["balance"] = GameState.cash
	entry["reason"] = reason
	_next_id += 1
	_history.append(entry)
	while _history.size() > MAX_HISTORY:
		_history.pop_front()
	return entry.duplicate(true)

func get_history() -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for entry in _history:
		result.append(entry.duplicate(true))
	return result

func latest() -> Dictionary:
	return {} if _history.is_empty() else _history.back().duplicate(true)

func history_size() -> int:
	return _history.size()

func clear_history() -> void:
	_history.clear()
	_next_id = 1
