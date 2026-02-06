using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Blade : MonoBehaviour
{
    private Collider bladeCollider;
    private bool slicing;

    private Transform bladePos;
    private Vector3 previousPosition;
    private bool updateSlice;

    private TrailRenderer bladeTrail;

    public float sliceForce = 5f;

    public Vector3 direction { get; private set; }
    public float minSliceVelocity = 0.75f;

    private void Awake(){
        bladeCollider = GetComponent<Collider>();
        bladeTrail = GetComponentInChildren<TrailRenderer>();
        bladePos = transform;
    }

    private void OnEnable(){
        StopSlicing();
    }

    private void OnDisable(){
        StopSlicing();
    }

    private void Start(){
        slicing = false;
        previousPosition = bladePos.position;
    }
    
    //get input
    private void Update(){
        // Calculate velocity
        direction = (bladePos.position - previousPosition) / Time.deltaTime;

        // Update previous position
        previousPosition = bladePos.position;

        // returns true if fast enough to slice
        updateSlice = direction.magnitude > minSliceVelocity;

        // if already slicing, either continue or stop
        if (slicing){
            if (!updateSlice){
                StopSlicing();
            }
        }
        // cases if not slicing already
        else{
            // either start slicing or do nothing
            if (updateSlice)
            {
                StartSlicing();
            }
        }
    }

    private void StartSlicing(){
        slicing = true;
        bladeCollider.enabled = true;

        //blade trail
        bladeTrail.enabled = true;
        bladeTrail.Clear();
    }

    private void StopSlicing(){
        slicing = false;
        bladeCollider.enabled = false;
        bladeTrail.enabled = false;
    }
}
