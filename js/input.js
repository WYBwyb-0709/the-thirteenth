/* 键盘输入：按帧记录按下与“刚按下”状态 */
class KeyboardState {
  constructor() {
    this.down = new Set();
    this.prev = new Set();
    this.onFirstGesture = null;
    this._gestureFired = false;
  }

  attach() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) {
        this._prevent(e);
        return;
      }
      this.down.add(e.code);
      this._prevent(e);
      this._fireGesture();
    });
    window.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
      this.prev.clear();
    });
  }

  _fireGesture() {
    if (this._gestureFired) return;
    this._gestureFired = true;
    if (this.onFirstGesture) this.onFirstGesture();
  }

  _prevent(e) {
    const blocked = [
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Space', 'Slash', 'Tab', 'Enter',
    ];
    if (blocked.includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
    }
  }

  isDown(code) {
    return this.down.has(code);
  }

  /** 本帧内首次按下（需在帧末调用 endFrame） */
  pressed(code) {
    return this.down.has(code) && !this.prev.has(code);
  }

  endFrame() {
    this.prev.clear();
    for (const c of this.down) this.prev.add(c);
  }
}
