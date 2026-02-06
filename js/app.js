import { RapierPhysics } from '../js/RapierPhysics.js';

// controller stuff
import { XRControllerModelFactory } from '../js/XRControllerModelFactory.js';
import { OrbitControls } from '../js/OrbitControls.js';

var APP = {
	Player: function () {
		var renderer = new THREE.WebGLRenderer( { antialias: true } );
		renderer.setPixelRatio( window.devicePixelRatio ); // TODO: Use player.setPixelRatio()

		var loader = new THREE.ObjectLoader();
		var camera, scene;

		var controllerL, controllerR
		// controller 1, controller 2

		var vrButton = VRButton.createButton( renderer ); // eslint-disable-line no-undef

		var events = {};

		var dom = document.createElement( 'div' );
		dom.appendChild( renderer.domElement );

		const controls = new OrbitControls( camera, renderer.domElement );
		controls.maxDistance = 10;
		controls.target.y = 1.6;
		controls.update();

		// physics vars
		var physics = new THREE.Vector3();
		var spheres;

		this.dom = dom;

		this.width = 500;
		this.height = 500;
		this.load = function ( json ) {
			var project = json.project;

			if ( project.vr !== undefined ) renderer.xr.enabled = project.vr;
			if ( project.shadows !== undefined ) renderer.shadowMap.enabled = project.shadows;
			if ( project.shadowType !== undefined ) renderer.shadowMap.type = project.shadowType;
			if ( project.toneMapping !== undefined ) renderer.toneMapping = project.toneMapping;
			if ( project.toneMappingExposure !== undefined ) renderer.toneMappingExposure = project.toneMappingExposure;

			this.setScene( loader.parse( json.scene ) );
			this.setCamera( loader.parse( json.camera ) );
			
			// debugging scene camera
			console.log("camera position:", camera.position);

			events = {
				init: [],
				start: [],
				stop: [],
				keydown: [],
				keyup: [],
				pointerdown: [],
				pointerup: [],
				pointermove: [],
				update: []
			};

			var scriptWrapParams = 'player,renderer,scene,camera';
			var scriptWrapResultObj = {};

			for ( var eventKey in events ) {

				scriptWrapParams += ',' + eventKey;
				scriptWrapResultObj[ eventKey ] = eventKey;

			}

			var scriptWrapResult = JSON.stringify( scriptWrapResultObj ).replace( /\"/g, '' );

			for ( var uuid in json.scripts ) {

				var object = scene.getObjectByProperty( 'uuid', uuid, true );

				if ( object === undefined ) {

					console.warn( 'APP.Player: Script without object.', uuid );
					continue;

				}

				var scripts = json.scripts[ uuid ];

				for ( var i = 0; i < scripts.length; i ++ ) {

					var script = scripts[ i ];

					var functions = ( new Function( scriptWrapParams, script.source + '\nreturn ' + scriptWrapResult + ';' ).bind( object ) )( this, renderer, scene, camera );

					for ( var name in functions ) {

						if ( functions[ name ] === undefined ) continue;

						if ( events[ name ] === undefined ) {

							console.warn( 'APP.Player: Event type not supported (', name, ')' );
							continue;

						}

						events[ name ].push( functions[ name ].bind( object ) );

					}

				}

			}

			dispatch( events.init, arguments );

		};

		this.setCamera = function ( value ) {

			camera = value;
			camera.aspect = this.width / this.height;
			camera.updateProjectionMatrix();

		};

		this.setScene = function ( value ) {

			scene = value;

		};

		this.setPixelRatio = function ( pixelRatio ) {

			renderer.setPixelRatio( pixelRatio );

		};

		this.setSize = function ( width, height ) {

			this.width = width;
			this.height = height;

			if ( camera ) {

				camera.aspect = this.width / this.height;
				camera.updateProjectionMatrix();

			}

			renderer.setSize( width, height );

		};

		function dispatch( array, event ) {

			for ( var i = 0, l = array.length; i < l; i ++ ) {

				array[ i ]( event );

			}

		}

		var time, startTime, prevTime;

		function animate() {

			time = performance.now();

			try {

				dispatch( events.update, { time: time - startTime, delta: time - prevTime } );

			} catch ( e ) {

				console.error( ( e.message || e ), ( e.stack || '' ) );

			}

			renderer.render( scene, camera );

			prevTime = time;

		}

		this.play = function () {

			if ( renderer.xr.enabled ) dom.append( vrButton );

			startTime = prevTime = performance.now();

			document.addEventListener( 'keydown', onKeyDown );
			document.addEventListener( 'keyup', onKeyUp );
			document.addEventListener( 'pointerdown', onPointerDown );
			document.addEventListener( 'pointerup', onPointerUp );
			document.addEventListener( 'pointermove', onPointerMove );

			dispatch( events.start, arguments );

			renderer.setAnimationLoop( animate );

		};

		this.stop = function () {

			if ( renderer.xr.enabled ) vrButton.remove();

			document.removeEventListener( 'keydown', onKeyDown );
			document.removeEventListener( 'keyup', onKeyUp );
			document.removeEventListener( 'pointerdown', onPointerDown );
			document.removeEventListener( 'pointerup', onPointerUp );
			document.removeEventListener( 'pointermove', onPointerMove );

			dispatch( events.stop, arguments );

			renderer.setAnimationLoop( null );

		};

		this.render = function ( time ) {

			dispatch( events.update, { time: time * 1000, delta: 0 /* TODO */ } );

			renderer.render( scene, camera );

		};

		this.dispose = function () {

			renderer.dispose();

			camera = undefined;
			scene = undefined;

		};

		//

		function onKeyDown( event ) {

			dispatch( events.keydown, event );

		}

		function onKeyUp( event ) {

			dispatch( events.keyup, event );

		}

		function onPointerDown( event ) {

			dispatch( events.pointerdown, event );

		}

		function onPointerUp( event ) {

			dispatch( events.pointerup, event );

		}

		function onPointerMove( event ) {

			dispatch( events.pointermove, event );

		}

		// physics
		// function initPhysics() {
		this.initPhysics = async function (){
			physics = await RapierPhysics();

			// adding padded cell -------------------------------------
				// Floor
				{
				const geometry = new THREE.BoxGeometry( 6, 2, 6 );
				const material = new THREE.MeshNormalMaterial( { visible: false } );

				const floor = new THREE.Mesh( geometry, material );
				floor.position.y = - 1;
				floor.userData.physics = { mass: 0 };
				scene.add( floor );

				// Walls

				const wallPX = new THREE.Mesh( geometry, material );
				wallPX.position.set( 4, 3, 0 );
				wallPX.rotation.z = Math.PI / 2;
				wallPX.userData.physics = { mass: 0 };
				scene.add( wallPX );

				const wallNX = new THREE.Mesh( geometry, material );
				wallNX.position.set( - 4, 3, 0 );
				wallNX.rotation.z = Math.PI / 2;
				wallNX.userData.physics = { mass: 0 };
				scene.add( wallNX );

				const wallPZ = new THREE.Mesh( geometry, material );
				wallPZ.position.set( 0, 3, 4 );
				wallPZ.rotation.x = Math.PI / 2;
				wallPZ.userData.physics = { mass: 0 };
				scene.add( wallPZ );

				const wallNZ = new THREE.Mesh( geometry, material );
				wallNZ.position.set( 0, 3, - 4 );
				wallNZ.rotation.x = Math.PI / 2;
				wallNZ.userData.physics = { mass: 0 };
				scene.add( wallNZ );
				}

			// adding shapes ------------------------------------------

			// ADD JENGA PIECES HERE AND SLINGSHOT
			{
			const geometry = new THREE.BoxGeometry(3,.5,1);
			const sideGeometry = new THREE.BoxGeometry(1,.5,3);

			const red_color = new THREE.Color('red');
			let material = new THREE.MeshBasicMaterial( {color:red_color} );

			let blocks = new THREE.InstancedMesh(geometry, material, 10);
			blocks.instanceMatrix.setUsage( THREE.DynamicDrawUsage ); // will be updated every frame
			blocks.userData.physics = { mass: 1, restitution: 1.1 };
			blocks.position.set( .5, 0, 0);

			//Change tower height here. 
			const height = 5;
			const width = 3
			for( let h = 0; h< height; h++){
				if(h%2===0 )//even tower levels { 
					for(let w = 0; w < width; w++){
						material = new THREE.MeshBasicMaterial( {color:red_color} );
						material.color.setHex( Math.random() * 0xffffff ) 
						blocks = new THREE.Mesh(geometry, material);
						blocks.position.set( 1, h * 0.5  , w);
						scene.add(blocks);
					}
				
				else{ //odd tower levels
					for(let w = 0; w < width; w++){
						material = new THREE.MeshBasicMaterial( {color:red_color} );
						material.color.setHex( Math.random() * 0xffffff ) 
						blocks = new THREE.Mesh(sideGeometry, material);
						blocks.position.set( w, h*0.5, 1); 
						scene.add(blocks);
					}
				}
			}
			}

			// balls -------------------------------------------------
			const geometry = new THREE.IcosahedronGeometry( 0.08, 3 );
			const material = new THREE.MeshBasicMaterial();

			spheres = new THREE.InstancedMesh( geometry, material, 5 );
			spheres.setColorAt( 0, new THREE.Color() ); //need to fix color

			spheres.instanceMatrix.setUsage( THREE.DynamicDrawUsage ); // will be updated every frame
			spheres.userData.physics = { mass: 1, restitution: 1.1 };

			const matrix = new THREE.Matrix4();
			const color = new THREE.Color();

			for ( let i = 0; i < spheres.count; i ++ ) {

				const x = Math.random() * 4 - 2;
				const y = Math.random() * 4;
				const z = Math.random() * 4 - 2;

				matrix.setPosition( x, y, z );
				spheres.setMatrixAt( i, matrix );
				spheres.setColorAt( i, color.setHex( 0xffffff * Math.random() ) ); //need to fix color
				spheres.instanceColor.needsUpdate = true

			}

			scene.add( spheres );

			physics.addScene( scene ); // saying this isnt a function? NEEDED TO ADD PHYSICS

			}

	}

};

export { APP };
