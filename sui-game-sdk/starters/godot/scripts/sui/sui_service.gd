extends Node

# SuiService.gd - Autoload or instanced helper
class_name SuiService

const RPC_URL = "https://fullnode.testnet.sui.io"
var http_request: HTTPRequest
signal rpc_response(method, result, error)

func _ready():
	http_request = HTTPRequest.new()
	add_child(http_request)
	http_request.request_completed.connect(_on_request_completed)
	print("[SuiService] Ready.")

func get_owned_objects(address: String):
	# Request objects with Type info
	var method = "suix_getOwnedObjects"
	var params = [address, { "options": { "showType": true } }]
	send_rpc(method, params)

func construct_move_call(package: String, module: String, function: String, args: Array, sender: String):
	return spawn_asset(package, module, function, args, sender)

# Spawns asset / executes move call (AssetSpawner concept from SDK)
func spawn_asset(package: String, module: String, function: String, args: Array, sender: String):
	var payload = {
		"target": "%s::%s::%s" % [package, module, function],
		"arguments": args,
		"sender": sender,
		"type": "move_call"
	}
	print("[SuiService] Asset Spawn Payload: ", JSON.stringify(payload))
	return payload

# Syncs game state (GameStateSync concept from SDK)
func sync_state(address: String):
	var method = "suix_getOwnedObjects"
	var params = [address, { "options": { "showType": true } }]
	send_rpc(method, params)

func send_rpc(method: String, params: Array):
	var body = JSON.stringify({
		"jsonrpc": "2.0", 
		"id": 1, 
		"method": method, 
		"params": params
	})
	var headers = ["Content-Type: application/json"]
	var err = http_request.request(RPC_URL, headers, HTTPClient.METHOD_POST, body)
	if err != OK:
		emit_signal("rpc_response", method, null, "HTTP Request Failed")

func _on_request_completed(_result, response_code, _headers, body):
	if response_code == 200:
		var json = JSON.parse_string(body.get_string_from_utf8())
		if "error" in json:
			emit_signal("rpc_response", "unknown", null, json["error"])
		else:
			emit_signal("rpc_response", "unknown", json["result"], null) 
	else:
		emit_signal("rpc_response", "unknown", null, str(response_code))
