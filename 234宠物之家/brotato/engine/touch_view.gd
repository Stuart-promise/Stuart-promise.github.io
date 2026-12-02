extends Node

var view
var menu_open = false

func _ready():
	pause_mode = Node.PAUSE_MODE_PROCESS
	view = JavaScript.get_interface("BrotatoView")

func _process(_delta):
	var tree = get_tree()
	var scene = tree.current_scene
	var open = false
	if scene and scene.filename == "res://main.tscn":
		# Upgrades, loot and retry dialogs all follow the end-of-wave timer.
		open = tree.paused or scene._end_wave_timer_timedout
	if open != menu_open:
		menu_open = open
		if view and view.waveMenuChanged:
			view.waveMenuChanged(open)
