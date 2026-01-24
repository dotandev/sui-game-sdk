using UnityEngine;

public class PlayerController : MonoBehaviour
{
    public float MoveSpeed = 5f;
    
    private Vector2 _input;
    private Rigidbody2D _rb;

    private void Awake()
    {
        _rb = GetComponent<Rigidbody2D>();
    }

    private void Update()
    {
        // Simple Top-Down Movement
        float x = Input.GetAxisRaw("Horizontal");
        float y = Input.GetAxisRaw("Vertical");
        _input = new Vector2(x, y).normalized;
        
        // Animation logic would go here
    }

    private void FixedUpdate()
    {
        if (_rb != null)
        {
            _rb.velocity = _input * MoveSpeed;
        }
    }
    
    public void PlayAttackAnimation()
    {
        Debug.Log("Player swinging sword visualization!");
    }
}
