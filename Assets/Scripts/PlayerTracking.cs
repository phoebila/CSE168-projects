using UnityEngine;

public class TransformToPlayerView : MonoBehaviour
{
    public Transform cameraTarget; // Reference to the player's camera
    public float X, Y, Z;
    public Vector3 localTransform => new Vector3(X, Y, Z);

    // Update is called once per frame
    void Update()
    {
    
        // Calculate the position in front of the player
        Vector3 desiredPosition = cameraTarget.position + -(cameraTarget.forward) * Z + cameraTarget.right * X;

        // Ensure the object is always facing the player's camera
        transform.LookAt(cameraTarget);

        // Smoothly move the button to the desired position
        transform.position = Vector3.Lerp(transform.position, desiredPosition, Time.deltaTime * 0.25f); // Adjust speed as necessary
    }
}