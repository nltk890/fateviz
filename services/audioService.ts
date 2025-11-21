export class AudioController {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private dataArray: Uint8Array | null = null;

  init(audioElement: HTMLAudioElement) {
    if (this.audioCtx) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.audioCtx = new AudioContextClass();
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 2048;
    
    this.source = this.audioCtx.createMediaElementSource(audioElement);
    this.source.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    const bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(bufferLength);
    this.audioElement = audioElement;
  }

  getFrequencyData(): Uint8Array {
    if (this.analyser && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray);
      return this.dataArray;
    }
    return new Uint8Array(0);
  }

  getAverageFrequency(): number {
    const data = this.getFrequencyData();
    if (data.length === 0) return 0;
    let sum = 0;
    for(let i = 0; i < data.length; i++) {
        sum += data[i];
    }
    return sum / data.length;
  }
  
  getBassEnergy(): number {
      const data = this.getFrequencyData();
      if (data.length === 0) return 0;
      // Bass is roughly the first 10-20% of the spectrum
      const range = Math.floor(data.length * 0.1);
      let sum = 0;
      for(let i = 0; i < range; i++) {
          sum += data[i];
      }
      return sum / range;
  }

  resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }
  
  getDestination() {
      return this.audioCtx?.destination;
  }
  
  getContext() {
      return this.audioCtx;
  }

  getSource() {
      return this.source;
  }
}

export const audioController = new AudioController();