import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RobotVisualizerProps {
  jointAngles?: {
    base: number;
    shoulder: number;
    elbow: number;
    wrist: number;
  };
  endEffectorPosition?: [number, number, number];
}

const RobotVisualizer: React.FC<RobotVisualizerProps> = ({ 
  jointAngles = { base: 0, shoulder: 0, elbow: 0, wrist: 0 },
  endEffectorPosition = [0, 0.5, 0]
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(1, 1, 1);
    camera.lookAt(0, 0.5, 0);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Base/Ground
    const baseGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 32);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    // Simple arm visualization (placeholder)
    const armLength = 0.3;
    const linkGeometry = new THREE.BoxGeometry(0.05, armLength, 0.05);
    const linkMaterial = new THREE.MeshStandardMaterial({ color: 0x4444ff });

    // Create joints as a group
    const armGroup = new THREE.Group();
    scene.add(armGroup);

    // Base joint
    const baseJoint = new THREE.Group();
    baseJoint.position.y = 0.1;
    armGroup.add(baseJoint);

    // Shoulder link
    const shoulderLink = new THREE.Mesh(linkGeometry, linkMaterial);
    shoulderLink.position.y = armLength / 2;
    shoulderLink.castShadow = true;
    baseJoint.add(shoulderLink);

    // Elbow joint
    const elbowJoint = new THREE.Group();
    elbowJoint.position.y = armLength;
    baseJoint.add(elbowJoint);

    // Elbow link
    const elbowLink = new THREE.Mesh(linkGeometry.clone(), linkMaterial.clone());
    elbowLink.position.y = armLength / 2;
    elbowLink.castShadow = true;
    elbowJoint.add(elbowLink);

    // Wrist/End effector
    const endEffector = new THREE.Sphere(0.05);
    const endEffectorGeometry = new THREE.SphereGeometry(0.05, 16, 16);
    const endEffectorMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const endEffectorMesh = new THREE.Mesh(endEffectorGeometry, endEffectorMaterial);
    endEffectorMesh.position.y = armLength;
    endEffectorMesh.castShadow = true;
    elbowJoint.add(endEffectorMesh);

    // Update function
    const updateRobot = () => {
      // Apply joint rotations (in radians)
      baseJoint.rotation.y = THREE.MathUtils.degToRad(jointAngles.base);
      shoulderLink.parent!.rotation.z = THREE.MathUtils.degToRad(jointAngles.shoulder);
      elbowLink.parent!.rotation.z = THREE.MathUtils.degToRad(jointAngles.elbow);
    };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      updateRobot();
      renderer.render(scene, camera);
    };
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    // Update robot visualization when angles change
    // This will be called whenever jointAngles prop changes
  }, [jointAngles]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '400px',
        border: '2px solid #333',
        borderRadius: '8px',
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, #87ceeb, #e0f6ff)'
      }}
    />
  );
};

export default RobotVisualizer;
