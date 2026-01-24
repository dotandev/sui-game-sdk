using System.Collections;
using UnityEngine;
using UnityEngine.Events;

public class HeroManager : MonoBehaviour
{
    [Header("Game Config")]
    public string GamePackageId = "0x_REPLACE_WITH_PACKAGE_ID";
    public string HeroModule = "hero";

    [Header("Events")]
    public UnityEvent OnHeroFound;
    public UnityEvent OnHeroMissing;

    private string _heroObjectId;

    private void Start()
    {
        // Wait for initialization
        StartCoroutine(WaitForInit());
    }

    private IEnumerator WaitForInit()
    {
        while (string.IsNullOrEmpty(SuiManager.Instance.ActiveAddress))
        {
            yield return new WaitForSeconds(0.5f);
        }
        CheckForHero();
    }

    public void MintHero(string heroName)
    {
        Debug.Log($"Minting Hero: {heroName}...");
        // Uses the "Spawner" concept
        SuiManager.Instance.SpawnAsset(
            GamePackageId, 
            HeroModule, 
            "mint_hero", 
            new string[] { heroName }, 
            (payload) => {
                Debug.Log(">> SIGN THIS PAYLOAD (Mint): " + payload);
            }
        );
    }

    public void SlayBoar()
    {
        if (string.IsNullOrEmpty(_heroObjectId))
        {
            Debug.LogError("No Hero to slay with!");
            return;
        }

        Debug.Log("Slaying Boar...");
        // Uses the "Spawner" concept (Action execution)
        SuiManager.Instance.SpawnAsset(
            GamePackageId, 
            HeroModule, 
            "slay_boar", 
            new string[] { _heroObjectId }, 
            (payload) => Debug.Log(">> SIGN THIS PAYLOAD (Slay): " + payload)
        );
    }

    public void CheckForHero()
    {
        string address = SuiManager.Instance.ActiveAddress;
        // Request owned objects with type info
        // JSON-RPC params: [address, { showType: true }]
        // We manually construct the inner object JSON for the string param
        string queryParams = $"[\"{address}\", {{ \"options\": {{ \"showType\": true }} }}]";

        StartCoroutine(SuiManager.Instance.RpcCall(
            "suix_getOwnedObjects", 
            queryParams, 
            (response) => {
                // Naive parsing for demo. Use NewtonSoft in real project.
                if (response.Contains($"{GamePackageId}::{HeroModule}::Hero"))
                {
                    Debug.Log("Hero found via RPC!");
                    // Hypothetical parsing:
                    // _heroObjectId = ExtractId(response); 
                    // _heroObjectId = "0x123..."; // Mock for now if parsing fails
                    
                    // Allow manual set for demo if parsing fails (since JsonUtility is weak with nested arrays)
                    _heroObjectId = "0x_MOCKED_ID_IF_PARSING_FAILS";
                    OnHeroFound?.Invoke();
                }
                else
                {
                    Debug.Log("No Hero found.");
                    OnHeroMissing?.Invoke();
                }
            },
            (error) => Debug.LogError("Failed to check hero: " + error)
        ));
    }
}
