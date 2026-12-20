window.__ModuleLoader__.load({
  id: '@local/turn-chime-client',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef } = React;

    // Play a short, pleasant two-tone chime in the renderer (GUI) process.
    // Web Audio needs no asset file and stays in the user's desktop session.
    function playChime() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const now = ctx.currentTime;
        [[880, 0], [1174.66, 0.14]].forEach(([freq, offset]) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.32);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.34);
        });
        setTimeout(() => { try { ctx.close(); } catch {} }, 900);
      } catch {}
    }

    function TurnChime({ useSession }) {
      const running = useSession ? useSession((s) => s.running) : false;
      const prev = useRef(running);
      useEffect(() => {
        const was = prev.current;
        prev.current = running;
        // completion = running went true -> false (a turn just ended)
        if (was === true && running === false) playChime();
      }, [running]);
      return null;
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock', id: 'turn-chime-client', order: 12,
        }, TurnChime));
      },
    };
  },
});
