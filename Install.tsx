import React, { useEffect, useRef, useState } from "react";
import { MonitorDown } from "lucide-react";
type Prompt = Event & { prompt(): Promise<void> };
export default function Install() {
  const [available, setAvailable] = useState(false);
  const event = useRef<Prompt | null>(null);
  const [installed, hide] = useState(
    matchMedia("(display-mode: standalone)").matches ||
      !!(navigator as Navigator & { standalone?: boolean }).standalone,
  );
  const help = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function openInstall() {
      if (location.hash === "#install" && help.current) {
        help.current.showModal();
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search,
        );
      }
    }
    openInstall();
    window.addEventListener("hashchange", openInstall);
    function ready(e: Event) {
      e.preventDefault();
      event.current = e as Prompt;
      setAvailable(true);
    }
    function done() {
      hide(true);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("hashchange", openInstall);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  async function install() {
    const request = event.current;
    event.current = null;
    setAvailable(false);
    if (request)
      try {
        await request.prompt();
        help.current?.close();
        return;
      } catch {}
    help.current?.showModal();
  }
  return installed ? null : (
    <>
      <button
        className="install"
        aria-label="Install AptaFold"
        title="Install AptaFold"
        onClick={install}
      >
        <MonitorDown />
        <span>Install PWA</span>
      </button>
      <dialog ref={help} aria-label="Install AptaFold">
        <h2>Install AptaFold</h2>
        {available && (
          <button className="primary" onClick={install}>
            Install AptaFold
          </button>
        )}
        <p>
          <b>iPhone or iPad</b> · Open in Safari, tap Share, choose Add to Home
          Screen and tap Add.
        </p>
        <p>
          <b>Android or desktop</b> · Open the browser menu in Chrome or Edge
          and choose Install app or Add to Home screen.
        </p>
        <p>
          If unavailable, open the HTTPS link in your regular browser and check
          whether AptaFold is already installed.
        </p>
        <button className="primary" onClick={() => help.current?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
