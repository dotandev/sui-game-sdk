extends Node

# HeroController.gd
# Logic for the Hero game

const GAME_PACKAGE_ID = "0x_REPLACE_WITH_PACKAGE_ID"
const HERO_MODULE = "hero"
# In a real game, this comes from the Session/Wallet
const PLAYER_ADDRESS = "0x_PLAYER_ADDRESS_HERE"

var sui_service: SuiService
var hero_id = null

func _ready():
	# Instance the service manually if not autoloaded, or find it
	sui_service = SuiService.new()
	add_child(sui_service) # Add to tree to enable processing
	
	sui_service.rpc_response.connect(_on_sui_response)
	
	# Wait a bit or trigger via UI
	print("HeroController ready. Call check_hero() to start.")
	check_hero()

func check_hero():
	print("Checking for Hero...")
	sui_service.sync_state(PLAYER_ADDRESS)

func mint_hero():
	print("Minting Hero...")
	sui_service.spawn_asset(GAME_PACKAGE_ID, HERO_MODULE, "mint_hero", ["GodotWarrior"], PLAYER_ADDRESS)

func slay_boar():
	if hero_id:
		print("Slaying Boar...")
		sui_service.spawn_asset(GAME_PACKAGE_ID, HERO_MODULE, "slay_boar", [hero_id], PLAYER_ADDRESS)
	else:
		print("No Hero to slay with!")

func _on_sui_response(_method, result, error):
	if error:
		print("RPC Error: ", error)
		return
	
	# Parse for Hero
	if result and typeof(result) == TYPE_DICTIONARY and "data" in result:
		var found = false
		for obj in result["data"]:
			var type_str = obj.get("data", {}).get("type", "")
			if "%s::%s::Hero" % [GAME_PACKAGE_ID, HERO_MODULE] in type_str:
				hero_id = obj["data"]["objectId"]
				print("Hero FOUND: ", hero_id)
				found = true
				break
		if not found:
			print("No hero found.")
