
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Toggle from "../../components/TogglePanel/Toggle";
import style from "./Auth.module.css";
import Register from "../../components/RegisterForm/Register";
import Login from "../../components/LoginForm/Login";
import Loader from "../../components/Loader/Loader";
import gsap from "gsap";
import { useLocation, useNavigate } from "react-router-dom";

const MOBILE_MAX_WIDTH = 800;

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth <= MOBILE_MAX_WIDTH
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_MAX_WIDTH);

    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
};

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const startOnLogin = location.pathname === "/login";

  const panelRef = useRef(null);
  const contentref = useRef(null);
  const registerRef = useRef(null);
  const loginRef = useRef(null);

  const [isLogin, setIsLogin] = useState(startOnLogin);
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);

  useLayoutEffect(() => {
    if (isMobile) return;

    const container = document.querySelector(`.${style.maincontainer}`);

    if (startOnLogin) {
      const moveX = container.offsetWidth - panelRef.current.offsetWidth;

      gsap.set(panelRef.current, {
        x: -moveX,
        borderRadius: "2rem 7rem 7rem 2rem",
      });

      gsap.set(registerRef.current, {
        opacity: 0,
        pointerEvents: "none",
      });

      gsap.set(loginRef.current, {
        opacity: 1,
        x: "0%",
        pointerEvents: "all",
      });
    } else {
      gsap.set(loginRef.current, {
        opacity: 0,
        pointerEvents: "none",
      });

      gsap.set(registerRef.current, {
        opacity: 1,
        x: "0%",
        pointerEvents: "all",
      });
    }

    gsap.set(contentref.current, {
      opacity: 1,
      x: "0%",
    });
  }, [isMobile]);

  const handlePanelMoveLeft = () => {
    if (isMobile) {
      setIsLogin(true);
      navigate("/login", { replace: true });
      return;
    }

    const container = document.querySelector(`.${style.maincontainer}`);
    const moveX = container.offsetWidth - panelRef.current.offsetWidth;
    const tl = gsap.timeline();

    tl.to(panelRef.current, {
      x: -moveX,
      duration: 0.8,
      ease: "power2.inOut",
      borderRadius: "2rem 7rem 7rem 2rem",
    })
      .to(
        contentref.current,
        {
          x: "30%",
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        registerRef.current,
        {
          opacity: 0,
          duration: 0.2,
          pointerEvents: "none",
        },
        "<"
      )
      .call(() => setIsLogin(true))
      .fromTo(
        loginRef.current,
        { opacity: 0, x: "20%" },
        {
          opacity: 1,
          x: "0%",
          duration: 0.6,
          pointerEvents: "all",
          ease: "power2.out",
        }
      )
      .fromTo(
        contentref.current,
        { opacity: 0, x: "-30%" },
        {
          opacity: 1,
          x: "0%",
          duration: 0.6,
          ease: "power2.out",
        },
        "<"
      )
      .call(() => navigate("/login", { replace: true }));
  };

  const handlePanelMoveRight = () => {
    if (isMobile) {
      setIsLogin(false);
      navigate("/register", { replace: true });
      return;
    }

    const tl = gsap.timeline();

    tl.to(panelRef.current, {
      x: "0%",
      duration: 0.8,
      ease: "power2.inOut",
      borderRadius: "7rem 2rem 2rem 7rem",
    })
      .to(
        contentref.current,
        {
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        loginRef.current,
        {
          opacity: 0,
          duration: 0.2,
          pointerEvents: "none",
        },
        "<"
      )
      .call(() => setIsLogin(false))
      .fromTo(
        registerRef.current,
        {
          x: "-20%",
          opacity: 0,
        },
        {
          x: "0%",
          opacity: 1,
          pointerEvents: "all",
          duration: 0.4,
          ease: "power2.inOut",
        },
        "<"
      )
      .fromTo(
        contentref.current,
        { x: "20%", opacity: 0 },
        {
          x: "0%",
          opacity: 1,
          ease: "power2.inOut",
          duration: 0.6,
        },
        "<"
      )
      .call(() => navigate("/register", { replace: true }));
  };

  return (
  <div className={style.Container}>
    {isRegisterLoading && <Loader text="Creating your account..." />}

    <div className={style.maincontainer}>
      {isMobile ? (
        isLogin ? (
          <Login
            handlePanelMoveRight={handlePanelMoveRight}
            LoginRef={loginRef}
          />
        ) : (
          <Register
            handlePanelMove={handlePanelMoveLeft}
            registerRef={registerRef}
            setIsRegisterLoading={setIsRegisterLoading}
          />
        )
      ) : (
        <>
          <Register
            handlePanelMove={handlePanelMoveLeft}
            registerRef={registerRef}
            setIsRegisterLoading={setIsRegisterLoading}
          />

          <Login
            handlePanelMoveRight={handlePanelMoveRight}
            LoginRef={loginRef}
          />

          <Toggle
            ref={panelRef}
            isLogin={isLogin}
            contentref={contentref}
          />
        </>
      )}
    </div>
  </div>
);
};

export default Auth;
