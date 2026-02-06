using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Spawner : MonoBehaviour
{
    private Collider spawnArea;

    public GameObject[] fruitPrefabs;

    public float minSpawnDelay = .25f;
    public float maxSpawnDelay = 1f;

    public float minAngle = -15f;
    public float maxAngle = 15f;

    public float minForce = 18f;
    public float maxForce = 22f;

    public float maxLifetime = 5f;


    private void Awake(){
        spawnArea = GetComponent<Collider>();
    }

    private void OnEnable(){
        StartCoroutine(Spawn());
    }

    private void OnDisable(){
        StopAllCoroutines();
    }

    private IEnumerator Spawn(){

        yield return new WaitForSeconds(5f);

        while (enabled){

            GameObject prefab = fruitPrefabs[Random.Range(0, fruitPrefabs.Length)];

            Vector3 position = new Vector3();
            position.x = Random.Range(spawnArea.bounds.min.x, spawnArea.bounds.max.x);
            position.y = Random.Range(spawnArea.bounds.min.y, spawnArea.bounds.max.y);
            position.z = Random.Range(spawnArea.bounds.min.z, spawnArea.bounds.max.z);

            Quaternion rotation = Quaternion.Euler(0f, 0f, Random.Range(minAngle, maxAngle));

            // spawn fruit
            GameObject fruit = Instantiate(prefab, position, rotation);

            //destroying fruit
            Destroy(fruit, maxLifetime);

            // launch fruit

            // Assuming you have a reference to the object's transform
            Transform objectTransform = transform;

            // Get the local direction along the -Z axis
            Vector3 localDirection = -Vector3.forward; // Assuming -Z axis is what you want

            // Convert the local direction to world space direction
            Vector3 worldDirection = objectTransform.TransformDirection(localDirection);

            float force = Random.Range(minForce, maxForce);
            fruit.GetComponent<Rigidbody>().AddForce(worldDirection * force, ForceMode.Impulse);


            yield return new WaitForSeconds(Random.Range(minSpawnDelay, maxSpawnDelay)); 
        }
    }
}




