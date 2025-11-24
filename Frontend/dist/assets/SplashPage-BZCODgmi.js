import{u as o,r as s,j as e}from"./index-Bz-RABxE.js";function r({duration:t=3e3}){const i=o();return s.useEffect(()=>{const a=setTimeout(()=>{i("/app/home")},t);return()=>{clearTimeout(a)}},[i,t]),e.jsx("div",{className:"logo-splash-container",children:e.jsxs("div",{className:"logo-container",children:[e.jsx("style",{children:`
          .logo-splash-container {
            margin: 0;
            padding: 0;
            height: 100vh;
            background: #4b0e1e;
            display: flex;
            justify-content: center;
            align-items: center;
          }

          .logo-container {
            width: 320px;
            height: 320px;
            background: #4b0e1e;
            border-radius: 60px;
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
            animation: logoFadeIn 0.8s ease-out;
          }

          .link-shape {
            position: absolute;
            width: 240px;
            height: 240px;
            border-radius: 50px;
            background: linear-gradient(135deg, #f9a825, #ff6f00);
            transform: rotate(45deg);
            animation: logoPulse 2s ease-in-out infinite;
          }

          .link-overlay {
            position: absolute;
            width: 140px;
            height: 140px;
            border-radius: 35px;
            background: white;
            transform: rotate(-45deg);
          }

          .logo-title {
            position: absolute;
            font-size: 42px;
            font-weight: 700;
            color: #4b0e1e;
            letter-spacing: -2px;
            text-align: center;
            z-index: 10;
            animation: titleGlow 3s ease-in-out infinite;
          }

          @keyframes logoFadeIn {
            from {
              opacity: 0;
              transform: scale(0.8);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          @keyframes logoPulse {
            0% {
              transform: rotate(45deg) scale(1);
            }
            50% {
              transform: rotate(45deg) scale(1.05);
            }
            100% {
              transform: rotate(45deg) scale(1);
            }
          }

          @keyframes titleGlow {
            0% {
              text-shadow: 0 0 8px rgba(75, 14, 30, 0.4);
            }
            50% {
              text-shadow: 0 0 20px rgba(75, 14, 30, 0.7);
            }
            100% {
              text-shadow: 0 0 8px rgba(75, 14, 30, 0.4);
            }
          }

          @media (max-width: 768px) {
            .logo-container {
              width: 240px;
              height: 240px;
            }

            .link-shape {
              width: 180px;
              height: 180px;
            }

            .link-overlay {
              width: 105px;
              height: 105px;
            }

            .logo-title {
              font-size: 32px;
            }
          }

          @media (max-width: 480px) {
            .logo-container {
              width: 200px;
              height: 200px;
            }

            .link-shape {
              width: 150px;
              height: 150px;
            }

            .link-overlay {
              width: 88px;
              height: 88px;
            }

            .logo-title {
              font-size: 28px;
            }
          }
        `}),e.jsx("div",{className:"link-shape"}),e.jsx("div",{className:"link-overlay"}),e.jsx("div",{className:"logo-title",children:"LinkA"})]})})}export{r as default};
//# sourceMappingURL=SplashPage-BZCODgmi.js.map
