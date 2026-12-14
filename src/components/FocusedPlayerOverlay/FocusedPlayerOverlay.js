import React, { Component } from 'react';
import FocusedPlayerBar from '../FocusedPlayerBar/FocusedPlayerBar';

const EMPTY_PLAYER = { name: '', boost: 0, goals: 0, shots: 0, assists: 0, saves: 0, demos: 0 };

// Stand-alone page (/focused-player-bar) with the slim stat bar for the player the
// camera is following. Add it as its own 1920x1080 browser source in OBS.
// Data comes from the SOS plugin websocket; show/hide follows the same
// overlayShowing / targetOverlayShowing switches as the in-game overlay.
class FocusedPlayerOverlay extends Component {
  constructor(props) {
    super(props);
    this.state = {
      player: EMPTY_PLAYER,
      team: 0,
      hasTarget: false,
      isReplay: false,
      overlayShowing: false,
      targetOverlayShowing: false,
    };
  }

  componentDidMount() {
    this.closed = false;
    this.connect();
    this.pollInterval = setInterval(() => {
      fetch(`http://${process.env.REACT_APP_HOST_IP}:3002/current-game`)
        .then((res) => res.json())
        .then(
          (result) => this.setState({
            overlayShowing: result.overlayShowing,
            targetOverlayShowing: result.targetOverlayShowing,
          }),
          () => {}
        );
    }, 100);
  }

  componentWillUnmount() {
    clearInterval(this.pollInterval);
    clearTimeout(this.reconnectTimeout);
    this.closed = true;
    if (this.ws) this.ws.close();
  }

  connect() {
    const ws = new WebSocket(`ws://${process.env.REACT_APP_HOST_IP}:49322`);
    this.ws = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ event: 'wsRelay:register', data: 'game:update_state' }));
    };
    ws.onmessage = (message) => {
      const event = JSON.parse(message.data);
      if (event.event === 'game:update_state') this.handleUpdate(event.data);
    };
    ws.onclose = () => {
      if (!this.closed && this.ws === ws) this.reconnectTimeout = setTimeout(() => this.connect(), 2000);
    };
  }

  handleUpdate(d) {
    const game = d.game || {};
    const target = game.hasTarget ? (d.players || {})[game.target] || Object.values(d.players || {}).find((p) => p.id === game.target) : null;
    this.setState({
      hasTarget: !!target,
      isReplay: !!game.isReplay,
      player: target || EMPTY_PLAYER,
      team: target ? target.team : 0,
    });
  }

  render() {
    const { player, team, hasTarget, isReplay, overlayShowing, targetOverlayShowing } = this.state;
    return (
      <FocusedPlayerBar
        player={player}
        team={team}
        visible={overlayShowing && targetOverlayShowing && hasTarget && !isReplay} />
    );
  }
}

export default FocusedPlayerOverlay;
