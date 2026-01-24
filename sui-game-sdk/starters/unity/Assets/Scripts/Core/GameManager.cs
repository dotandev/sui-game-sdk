using UnityEngine;

public class GameManager : MonoBehaviour
{
    [Header("UI References")]
    public GameObject LoginPanel;
    public GameObject GamePanel;
    
    [Header("Dependencies")]
    public SuiManager Sui;
    public HeroManager Hero;

    private void Start()
    {
        // Simulating a game boot sequence
        Debug.Log("Game Starting...");
        LoginPanel.SetActive(true);
        GamePanel.SetActive(false);
    }

    public void OnLoginClicked()
    {
        // Mock Login
        string mockAddress = "0x7e875ea78ee09f08d72e2676cf84e0f1c8ac61094297ee4a057aa015e297ca"; 
        Sui.Initialize(mockAddress);
        
        LoginPanel.SetActive(false);
        GamePanel.SetActive(true);
        
        // HeroManager will auto-check on init, but we can trigger it too
        // Hero.CheckForHero();
    }
    
    public void OnExitClicked()
    {
        Application.Quit();
    }
}
