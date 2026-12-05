extends SceneTree

const PATHS := [
	"C:/Users/user/east-van-web/assets/audio/soundtrack/explore.wav",
	"C:/Users/user/east-van-web/assets/audio/soundtrack/title.wav",
	"C:/Users/user/east-van-web/assets/audio/soundtrack/night.wav",
	"C:/Users/user/east-van-web/assets/audio/soundtrack/chase.wav",
	"C:/Users/user/east-van-web/assets/audio/soundtrack/cash.wav",
	"C:/Users/user/east-van-web/assets/audio/soundtrack/success.wav",
	"C:/Users/user/east-van-web/assets/audio/voice/the_twenty_dollar_emergency_011.wav",
	"C:/Users/user/east-van-web/assets/audio/voice/the_last_train_to_thursday_021.wav",
]

func _initialize() -> void:
	var failures := 0
	for path in PATHS:
		var stream := AudioStreamWAV.load_from_file(path)
		if stream == null:
			failures += 1
			push_error("FAIL audio could not load: " + path)
			continue
		var non_silent := false
		for value in stream.data:
			if value != 0:
				non_silent = true
				break
		if stream.get_length() <= 0.01 or not non_silent:
			failures += 1
			push_error("FAIL audio empty or silent: " + path)
		else:
			print("PASS audio ", path.get_file(), " duration=", stream.get_length(), " seconds")
	print("V1 AUDIO: ", PATHS.size() - failures, "/", PATHS.size(), " decoded and non-silent")
	quit(0 if failures == 0 else 1)
