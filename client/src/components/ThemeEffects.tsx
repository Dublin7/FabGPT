import { useEffect } from "react";
import { useTheme } from "@/contexts/ThemeContext";

export default function ThemeEffects() {
  const { currentTheme } = useTheme();

  useEffect(() => {
    // Clean up previous effects
    const existingEffects = document.querySelectorAll(".theme-effect-element");
    existingEffects.forEach(el => el.remove());

    if (currentTheme === "ocean") {
      // Create underwater bubbles
      const createBubble = () => {
        const bubble = document.createElement("div");
        bubble.className = "bubble theme-effect-element";
        bubble.style.left = Math.random() * 100 + "%";
        bubble.style.animationDelay = Math.random() * 5 + "s";
        bubble.style.animationDuration = (15 + Math.random() * 10) + "s";
        document.body.appendChild(bubble);

        // Remove bubble after animation
        setTimeout(() => {
          bubble.remove();
        }, 25000);
      };

      // Create initial bubbles
      for (let i = 0; i < 5; i++) {
        setTimeout(() => createBubble(), i * 2000);
      }

      // Continue creating bubbles periodically
      const bubbleInterval = setInterval(createBubble, 5000);

      return () => {
        clearInterval(bubbleInterval);
        const bubbles = document.querySelectorAll(".bubble");
        bubbles.forEach(b => b.remove());
      };
    }

    if (currentTheme === "sakura") {
      // Create falling sakura petals
      const createPetal = () => {
        const petal = document.createElement("div");
        petal.className = "petal theme-effect-element";
        petal.style.left = Math.random() * 100 + "%";
        petal.style.animationDelay = Math.random() * 3 + "s";
        petal.style.animationDuration = (8 + Math.random() * 5) + "s";
        document.body.appendChild(petal);

        // Remove petal after animation
        setTimeout(() => {
          petal.remove();
        }, 15000);
      };

      // Create initial petals
      for (let i = 0; i < 8; i++) {
        setTimeout(() => createPetal(), i * 1500);
      }

      // Continue creating petals periodically
      const petalInterval = setInterval(createPetal, 3000);

      return () => {
        clearInterval(petalInterval);
        const petals = document.querySelectorAll(".petal");
        petals.forEach(p => p.remove());
      };
    }

    // Matrix rain effect
    if (currentTheme === "matrix") {
      const canvas = document.createElement("canvas");
      canvas.className = "theme-effect-element";
      canvas.style.position = "fixed";
      canvas.style.top = "0";
      canvas.style.left = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      canvas.style.zIndex = "0";
      canvas.style.opacity = "0.1";
      document.body.appendChild(canvas);

      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const columns = Math.floor(canvas.width / 20);
        const drops: number[] = [];
        
        for (let i = 0; i < columns; i++) {
          drops[i] = Math.floor(Math.random() * -50);
        }

        const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}";
        const matrixArray = matrix.split("");

        const draw = () => {
          ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          ctx.fillStyle = "#00ff00";
          ctx.font = "15px monospace";
          
          for (let i = 0; i < drops.length; i++) {
            const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
            ctx.fillText(text, i * 20, drops[i] * 20);
            
            if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
              drops[i] = 0;
            }
            
            drops[i]++;
          }
        };

        const matrixInterval = setInterval(draw, 35);

        return () => {
          clearInterval(matrixInterval);
          canvas.remove();
        };
      }
    }

    // Clean up function for themes without special effects
    return () => {
      const effects = document.querySelectorAll(".theme-effect-element");
      effects.forEach(el => el.remove());
    };
  }, [currentTheme]);

  return null;
}