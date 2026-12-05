extends Node

const MANIFEST_PATH := "res://data/integration/required_resources.json"

var main
var boot_ok := false
var last_report: Dictionary = {}

func setup(main_instance) -> void:
	main = main_instance
	validate_resources()

func validate_resources(manifest_path: String = MANIFEST_PATH) -> bool:
	boot_ok = false
	last_report = {
		"manifest": manifest_path,
		"required_missing": [],
		"optional_missing": [],
		"errors": [],
		"checked": 0
	}
	if not FileAccess.file_exists(manifest_path):
		_fail_required(manifest_path, "Restore the resource manifest from the I04 package.")
		return false
	var file := FileAccess.open(manifest_path, FileAccess.READ)
	if file == null:
		_fail_required(manifest_path, "Check file permissions, then restart the game.")
		return false
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		_fail_required(manifest_path, "Fix JSON at line %d: %s" % [json.get_error_line(), json.get_error_message()])
		return false
	if not json.data is Dictionary:
		_fail_required(manifest_path, "Use a JSON object with required and optional arrays.")
		return false
	var required: Variant = json.data.get("required", [])
	var optional: Variant = json.data.get("optional", [])
	if not required is Array or not optional is Array:
		_fail_required(manifest_path, "The required and optional fields must both be arrays.")
		return false
	for entry: Variant in required:
		_check_entry(entry, true)
	for entry: Variant in optional:
		_check_entry(entry, false)
	boot_ok = last_report["required_missing"].is_empty() and last_report["errors"].is_empty()
	if boot_ok:
		print("RESOURCE GUARD: Boot resources OK (%d checked); optional modules may degrade safely." % last_report["checked"])
	return boot_ok

func _check_entry(entry: Variant, required: bool) -> void:
	if not entry is Dictionary:
		_fail_required(MANIFEST_PATH, "Each resource entry must be an object with path and action strings.")
		return
	var path := str(entry.get("path", ""))
	var action := str(entry.get("action", "Restore this file from the original package."))
	if not path.begins_with("res://") or path.contains(".."):
		_fail_required(MANIFEST_PATH, "Invalid resource path '%s'; use a local res:// path." % path)
		return
	last_report["checked"] += 1
	if not FileAccess.file_exists(path):
		if required:
			_fail_required(path, action)
		else:
			_fail_optional(path, str(entry.get("module", "Optional module")), action)
		return
	var resource := FileAccess.open(path, FileAccess.READ)
	if resource == null:
		var message := "Check read permissions (Godot error %d), then restart." % FileAccess.get_open_error()
		if required:
			_fail_required(path, message)
		else:
			_fail_optional(path, str(entry.get("module", "Optional module")), message)

func _fail_required(path: String, action: String) -> void:
	last_report["required_missing"].append(path)
	var message := "RESOURCE GUARD: Required boot resource unavailable: %s. %s" % [path, action]
	last_report["errors"].append(message)
	push_error(message)

func _fail_optional(path: String, module: String, action: String) -> void:
	last_report["optional_missing"].append(path)
	push_warning("RESOURCE GUARD: %s disabled; missing %s. %s" % [module, path, action])
