import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let arrow;
let currArrow;
let activeObjs = [];
let objLoaded = false;
let markerSet = false;

export function startCurrentScene(scene, anchors, renderer) {
     // object loader
     if (!arrow) {
          const GLBloader = new GLTFLoader();
          GLBloader.load(
               // resource URL
               '../assets/models/arrow/Arrow.glb',
               // called when the resource is loaded
               function ( gltf ) {
                    arrow = gltf.scene;
                    arrow.matrixAutoUpdate = false;
                    arrow.visible = false;

                    // duplicate twice for each
                    currArrow = arrow.clone();
                    currArrow.visible = true;
                    activeObjs.push(currArrow);
                    scene.add(currArrow);
                    
                    currArrow = arrow.clone();
                    currArrow.visible = true;
                    activeObjs.push(currArrow);
                    scene.add(currArrow);

                    // add a third for displaying presentation object position
                    currArrow = arrow.clone();
                    currArrow.visible = true;
                    activeObjs.push(currArrow);
                    scene.add(currArrow);

                    objLoaded = true;
                    
               },
               // called while loading is progressing
               function ( xhr ) {
                    console.log( 'loading arrow: ' +
                         ( xhr.loaded / xhr.total * 100 ) + '% loaded' );
               },
               // called when loading has errors
               function ( error ) {
                    console.log(error);
               }
          );
     }
     else {
          currArrow = arrow.clone();
          currArrow.visible = true;
          activeObjs.push(currArrow);
          scene.add(currArrow);
          
          currArrow = arrow.clone();
          currArrow.visible = true;
          activeObjs.push(currArrow);
          scene.add(currArrow);
          
          // setPresentationPosition();
     }
}

const arrowScalar = new THREE.Matrix4();
arrowScalar.makeScale(0.5,0.4,0.5);

// walls are always inverted on hardware, so reverse the rotation to be towards viewer
const arrowRotation = new THREE.Matrix4();
arrowRotation.makeRotationX(Math.PI);

export function frameLogic(frame, xrRefSpace, headHitTestSource, anchors) {
     if (objLoaded) {
          // update anchor positions
          for (const anchor of anchors) {
               // only update the object's position if it's still in the list
               // of frame.trackedAnchors
               if (!frame.trackedAnchors.has(anchor)) {
                    continue;
               }
               const pose = frame.getPose(anchor.anchorSpace, xrRefSpace);
               const poseMatrix = pose.transform.matrix;
               // we have to convert to Three matrix or everything asplode
               const matrix4 = new THREE.Matrix4();
               matrix4.fromArray(poseMatrix);
               anchor.matrix = matrix4;
          }
          activeObjs[0].matrix.copy(anchors[0].matrix);
          activeObjs[0].matrix.multiply(arrowScalar);
          activeObjs[0].matrix.multiply(arrowRotation);
          activeObjs[0].matrix.decompose(activeObjs[0].position,
               activeObjs[0].quaternion, activeObjs[0].scale);
          activeObjs[1].matrix.copy(anchors[1].matrix);
          activeObjs[1].matrix.multiply(arrowScalar);
          activeObjs[1].matrix.multiply(arrowRotation);
          activeObjs[1].matrix.decompose(activeObjs[1].position,
               activeObjs[1].quaternion, activeObjs[1].scale);
          if (!markerSet) {
               setPresentationPosition();
          }
     }
}


export function selectLogic(event, scene, anchors) {
     if (markerSet) {
          return "PresentationActive";
     }
     //setPresentationPosition();
     
     // stay on current script
     return "";
}



// change offset as needed
const offsetDistance = -1;
function setPresentationPosition() {
     // create new matrix for third object
     const offsetMatrix = new THREE.Matrix4();
     //offsetMatrix.copy(activeObjs[0].matrix);

     // determine middle of two anchors
     const offsetPosition = new THREE.Vector3();
     offsetPosition.lerpVectors(activeObjs[0].position, activeObjs[1].position, 0.5);
     offsetPosition.y = activeObjs[0].position.y - 0.75;

     // move in between two anchors
     const translationMatrix = new THREE.Matrix4();
     translationMatrix.makeTranslation(offsetPosition);
     offsetMatrix.multiply(translationMatrix);

     // figure out offset direction and position
     const direction = new THREE.Vector3(0,offsetDistance,-.2);
     direction.applyQuaternion(activeObjs[0].quaternion);
     const offsetVector = direction.clone();

     const offsetTranslationMatrix = new THREE.Matrix4();
     offsetTranslationMatrix.makeTranslation(offsetVector);
     offsetMatrix.multiply(offsetTranslationMatrix);

     // figure out offset direction and position
     const rotationMatrix = new THREE.Matrix4();
     rotationMatrix.makeRotationFromQuaternion(activeObjs[0].quaternion);
     offsetMatrix.multiply(rotationMatrix);

     // scale
     offsetMatrix.multiply(arrowScalar);

     const newArr = activeObjs[2];
     newArr.matrix = offsetMatrix;
     newArr.matrix.decompose(newArr.position, newArr.quaternion, newArr.scale);
     newArr.visible = true;

     //activate flag so user can continue to presentation
     markerSet = true;
}

// clean up objects created and transition to presentation phase
export function exitScript() {
     
     while (activeObjs.length > 0) {
          let curr = activeObjs.pop();
          disposeGLTF(curr);
          curr.clear();
     }
     
     return false;
}

// thanks ChatGPT
function disposeGLTF(object) {
     object.traverse(function (child) {
          if (child instanceof THREE.Mesh) {
               child.geometry.dispose();
               if (child.material instanceof Array) {
                    child.material.forEach(function (material) {
                         material.dispose();
                    });
               } else {
                 child.material.dispose();
               }
          }
     });
}