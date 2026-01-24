using System;
using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

public class SuiManager : MonoBehaviour
{
    [Header("Configuration")]
    public string RpcUrl = "https://fullnode.testnet.sui.io";
    
    // In a real game, this would be managed by a Wallet Adapter
    public string ActiveAddress { get; private set; }

    public static SuiManager Instance { get; private set; }

    private void Awake()
    {
        if (Instance == null) Instance = this;
        else Destroy(gameObject);
    }

    public void Initialize(string address)
    {
        ActiveAddress = address;
        Debug.Log($"[SuiManager] Initialized with address: {ActiveAddress}");
    }

    /// <summary>
    /// Executes a read-only RPC call
    /// </summary>
    public IEnumerator RpcCall(string method, string paramsJson, Action<string> onSuccess, Action<string> onError)
    {
        // Simple JSON-RPC construction
        string jsonRequestBody = $"{{\"jsonrpc\":\"2.0\", \"id\": 1, \"method\": \"{method}\", \"params\": {paramsJson}}}";
        
        using (UnityWebRequest req = new UnityWebRequest(RpcUrl, "POST"))
        {
            byte[] bodyRaw = Encoding.UTF8.GetBytes(jsonRequestBody);
            req.uploadHandler = new UploadHandlerRaw(bodyRaw);
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", "application/json");

            yield return req.SendWebRequest();

            if (req.result != UnityWebRequest.Result.Success)
            {
                Debug.LogError($"[SuiManager] RPC Error: {req.error}");
                onError?.Invoke(req.error);
            }
            else
            {
                // Debug.Log($"[SuiManager] Response: {req.downloadHandler.text}");
                onSuccess?.Invoke(req.downloadHandler.text);
            }
        }
    }

    /// <summary>
    /// Spawns an asset by constructing a Move Call. 
    /// Corresponds to `AssetSpawner.spawn` in the JS SDK.
    /// </summary>
    public void SpawnAsset(string packageId, string module, string function, string[] args, Action<string> onConstructed)
    {
        // In the JS SDK: spawner.spawn(...)
        ConstructMoveCall(packageId, module, function, args, onConstructed);
    }

    /// <summary>
    /// Syncs game state by checking for events or object updates.
    /// Corresponds to `GameStateSync` in the JS SDK.
    /// </summary>
    public void SyncState(string address, Action<string> onResult)
    {
        string queryParams = $"[\"{address}\", {{ \"options\": {{ \"showType\": true }} }}]";
        StartCoroutine(RpcCall("suix_getOwnedObjects", queryParams, onResult, (err) => Debug.LogWarning(err)));
    }

    private void ConstructMoveCall(string packageId, string module, string function, string[] args, Action<string> onConstructed)
    {
        // Simulation of payload construction
        var moveCallInfo = new
        {
            target = $"{packageId}::{module}::{function}",
            arguments = args,
            sender = ActiveAddress,
            type = "move_call" // Tag for the wallet adapter
        };

        string json = JsonUtility.ToJson(moveCallInfo); 
        Debug.Log($"[SuiManager] Transaction Payload Ready: {json}");
        onConstructed?.Invoke(json);
    }
}
