import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let reticle;
let currHitTestResult;
let activeObjs = [];
let objLoaded = false;

export function startCurrentScene(scene, anchors, renderer) {
     // object loader, we only call this once and clone reticle to add to the scene
     if (!reticle) {
          const GLBloader = new GLTFLoader();
          GLBloader.load(
               // resource URL
               '../assets/models/reticle/reticle.gltf',
               // called when the resource is loaded
               function ( gltf ) {
                    gltf.scene.scale.set(1,1,1);
                    //gltf.scene.position.y = -0.14;
                    reticle = gltf.scene;
                    reticle.matrixAutoUpdate = false;
                    reticle.visible = false;
                    let currRet = reticle.clone();
                    activeObjs.push(currRet);
                    scene.add(currRet);
                    objLoaded = true;
               },
               // called while loading is progressing
               function ( xhr ) {
                    console.log( 'loading marker: ' +
                         ( xhr.loaded / xhr.total * 100 ) + '% loaded' );
               },
               // called when loading has errors
               function ( error ) {
                    console.log(error);
               }
          );
     }
     else {
          let currRet = reticle.clone();
          activeObjs.push(currRet);
          scene.add(currRet);
     }
}

// this function will run every frame
export function frameLogic(frame, xrRefSpace, headHitTestSource, anchors) {
     if (objLoaded) {
          if ( headHitTestSource ) {
               const hitTestResults = frame.getHitTestResults( headHitTestSource );
               if ( hitTestResults.length ) {
                    const hit = hitTestResults[ 0 ];
                    currHitTestResult = hit;
                    activeObjs[0].visible = true;
                    activeObjs[0].matrix.fromArray(hit.getPose(xrRefSpace).transform.matrix);
     
               } else {
                    activeObjs[0].visible = false;
               }
          }
     }
}

// abstracted for onSelect across different JS files
export function selectLogic(event, scene, anchors) {
     if ( activeObjs[0].visible ) {
          // add anchor to scene
          let anchor = currHitTestResult.createAnchor();
          anchors.push(anchor);

          // add visual representation
          let temp = activeObjs[0].clone();
          temp.visible = true;
          activeObjs.push(temp);
          scene.add(temp);
     }

     if (anchors.length == 2) {
          // move to next script
          return "ConfirmAnchors";
     }
     // stay on current script
     return "";
}

// clean up objects created and transition to presentation phase
export function exitScript() {
     while (activeObjs.length > 0) {
          let curr = activeObjs.pop();
          disposeGLTF(curr);
          curr.clear();
     }
     
     return true;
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

/*
Partially adapted from 
https://github.com/immersive-web/webxr-samples/tree/main

Copyright 2021 The Immersive Web Community Group

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/