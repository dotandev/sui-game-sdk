extends Node

# GameManager.gd
# Autoloaded global script

var player_score = 0
var game_active = false

func _ready():
	print("GameManager initialized.")

func start_game():
	game_active = true
	print("Game Started!")
