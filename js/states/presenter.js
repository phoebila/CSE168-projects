import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// loaders
const MANAGER = new THREE.LoadingManager();
const DRACO_LOADER = new DRACOLoader(MANAGER).setDecoderPath(
	`three/addons/libs/draco/gltf/`,
);
const KTX2_LOADER = new KTX2Loader(MANAGER).setTranscoderPath(
	`three/addons/jsm/libs/basis/`,
);


let activeObjs = [];
let currObj = 0;
let objPosition;

export function startCurrentScene(scene, anchors, renderer) {
     for (let i = 0; i < 4; i++) {
          activeObjs.push({ obj: null, json: null, isLoaded: false });
          loadGLTF(i, scene, renderer);
     }

     
     // now use to create object position for current slide object
     setPresentationPosition(anchors);
}

// const arrowScalar = new THREE.Matrix4();
// arrowScalar.makeScale(0.5,0.5,0.5);

// walls are always inverted on real hardware, this matrix will reverse
// the rotation to be towards viewer
const arrowRotation = new THREE.Matrix4();
arrowRotation.makeRotationX(Math.PI);

// data for scaling and rotating based on user input and initial json
let json;
let usrScale = 1;
const usrRotation = new THREE.Quaternion();
export function frameLogic(frame, xrRefSpace, headHitTestSource, anchors) {
     // update anchor positions
     for (const anchor of anchors) {
          // only update the object's position if it's still in the list
          // of frame.trackedAnchors
          if (!frame.trackedAnchors.has(anchor)) {
               continue;
          }
          const pose = frame.getPose(anchor.anchorSpace, xrRefSpace);
          const poseMatrix = pose.transform.matrix;
          //convert to Three matrix
          const matrix4 = new THREE.Matrix4();
          matrix4.fromArray(poseMatrix);
          anchor.matrix = matrix4;
     }
     if (activeObjs[currObj].isLoaded) {
          activeObjs[currObj].obj.visible = true;
          activeObjs[currObj].obj.matrix.copy(objPosition);
          activeObjs[currObj].obj.matrix.decompose(
               activeObjs[currObj].obj.position,
               activeObjs[currObj].obj.quaternion,
               activeObjs[currObj].obj.scale);
          activeObjs[currObj].obj.rotation.set(0,0,0);
          // add json modifiers if there are any
          if (activeObjs[currObj].json) {
               json = activeObjs[currObj].json;
               let currScale = json.scale + usrScale;
               activeObjs[currObj].obj.scale.set(currScale, currScale, currScale);
          }
          activeObjs[currObj].obj.setRotationFromQuaternion(usrRotation);
     }

     // check controller inputs
     // up and down are on gamepad.axes[3]
     // up is negative values, down positive values
     // left and right are on gamepad.axes[2]

     // button 4 is A button
     // button 5 is B button
     // button 0 is full press primary trigger
     // button 1 is full press grip trigger
     // button 3 is stick click
     if (frame.session.inputSources) {
          for (const input of frame.session.inputSources) {
               const gamepad = input.gamepad;
               if (gamepad) {
                    // adjust scaling for user
                    if (gamepad.axes[3] > 0.7) {
                         usrScale = usrScale - 0.01;
                    }
                    if (gamepad.axes[3] < -0.7) {
                         usrScale = usrScale + 0.01;
                    }
                    if (usrScale < 0.01) { usrScale = 0.01 }
                    if (usrScale > 10) { usrScale = 10 }
                    
                    if (gamepad.buttons[1].pressed) {
                         // rotate object with controller orientation
                         if (input.gripSpace) {
                              const gripPose = frame.getPose(input.gripSpace, xrRefSpace);
                              if (gripPose) {
                                   const transform = gripPose.transform;
                                   usrRotation.set(transform.orientation.x,
                                        transform.orientation.y,
                                        transform.orientation.z,
                                        transform.orientation.w);
                              }
                         }
                    }
                    else if (gamepad.buttons[3].pressed) {
                         usrRotation.set(0, 0, 0, 1);
                    }
               }
          }
     }
     
}

function sendData() {

}


export function selectLogic(event, scene, anchors) {
     //console.log(event);
     if (event.data) {
          const handedness = event.data.handedness;
          //console.log(event.data + ' ' + handedness);
          if (handedness === 'left') {
               if (currObj > 0) {
                    activeObjs[currObj].obj.visible = false;
                    usrScale = 1;
                    usrRotation.set(0, 0, 0, 1);
                    currObj--;
               }
          }
          else if (handedness === 'right') {
               if (currObj < 3) {
                    activeObjs[currObj].obj.visible = false;
                    usrScale = 1;
                    usrRotation.set(0, 0, 0, 1); 
                    currObj++;
               }
          }
          else {
               console.log('Unknown handedness:', handedness);
          }
     }
     
     
     // stay on current script
     return "";
}



// change as needed
const offsetDistance = -1;

function setPresentationPosition(anchors) {
     // extract anchor matrix info
     const anchor1 = new THREE.Matrix4();
     anchor1.copy(anchors[0].matrix);
     const anchor2 = new THREE.Matrix4();
     anchor2.copy(anchors[1].matrix);
     
     const anchor1pos = new THREE.Vector3();
     const anchor1quat = new THREE.Quaternion();
     const anchor1scale = new THREE.Vector3();
     const anchor2pos = new THREE.Vector3();
     const anchor2quat = new THREE.Quaternion();
     const anchor2scale = new THREE.Vector3();

     anchors[0].matrix.decompose(anchor1pos, anchor1quat, anchor1scale);
     anchors[1].matrix.decompose(anchor2pos, anchor2quat, anchor2scale);

     // create new matrix for presentation object
     const offsetMatrix = new THREE.Matrix4();

     // determine middle of two anchors
     const offsetPosition = new THREE.Vector3();
     //console.log(anchors[0].matrix);
     offsetPosition.lerpVectors(anchor1pos, anchor2pos, 0.5);
     offsetPosition.y = anchor1pos.y - 0.75;

     // move in between two anchors
     const translationMatrix = new THREE.Matrix4();
     translationMatrix.makeTranslation(offsetPosition);
     offsetMatrix.multiply(translationMatrix);

     // figure out offset direction and position
     const direction = new THREE.Vector3(0,offsetDistance,-.2);
     direction.applyQuaternion(anchor1quat);
     const offsetVector = direction.clone();

     const offsetTranslationMatrix = new THREE.Matrix4();
     offsetTranslationMatrix.makeTranslation(offsetVector);
     offsetMatrix.multiply(offsetTranslationMatrix);

     // figure out offset direction and position
     const rotationMatrix = new THREE.Matrix4();
     rotationMatrix.makeRotationFromQuaternion(anchor1quat);
     offsetMatrix.multiply(rotationMatrix);

     const position = new THREE.Vector3();
     position.setFromMatrixPosition(offsetMatrix);

     objPosition = offsetMatrix;
}

// clean up objects created and transition out of presentation
// not used in this scene since there is no next scene but it's here
// if ever needed
export function exitScript() {
     
     while (activeObjs.length > 0) {
          let curr = activeObjs.pop();
          disposeGLTF(curr);
          curr.clear();
     }
     
     return false;
}

// load the current objects as needed, paths are relative
// created assuming load function is called in sequential order
// i.e (num == zero in the first call)
const presPath = '../../presentation/objects/';
function loadGLTF(num, scene, renderer) {
     let json = null;
     let activePath = presPath + num;
     if (!activeObjs[num].isLoaded) {
          fetch(activePath + '/init.json')
               .then(response => response.json())
               .then(data => {
                    json = data;
               })
               .catch(error => {
                    console.error('Error fetching JSON: ', error);
               });
          const loader = new GLTFLoader(MANAGER)
               .setCrossOrigin('anonymous')
               .setDRACOLoader(DRACO_LOADER)
               .setKTX2Loader(KTX2_LOADER.detectSupport(renderer))
               .setMeshoptDecoder(MeshoptDecoder);
          loader.load(
               activePath + '/scene.gltf',
               function ( gltf ) {
                    gltf.scene.traverse(function(child) {
                         if (child.isMesh) {
                              child.material.extensions = child.material.extensions || {};
                              child.material.extensions['KHR_materials_unlit'] = true;
                         }
                    });
                    activeObjs[num].obj = gltf.scene;
                    activeObjs[num].obj.visible = false;
                    if (json) {
                         activeObjs[num].json = json;
                    }
                    scene.add(activeObjs[num].obj);

                    activeObjs[num].isLoaded = true;
               },
               // called while loading is progressing
               function ( xhr ) {
                    console.log( 'loading object: ' +
                         ( xhr.loaded / xhr.total * 100 ) + '% loaded' );
               },
               // called when loading has errors
               function ( error ) {
                    console.log(error);
               }
          );
     }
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