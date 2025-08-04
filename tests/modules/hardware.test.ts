import { HardwareModule } from '../../src/modules/hardware/HardwareModule';

describe('HardwareModule', () => {
  let hardwareModule: HardwareModule;
  
  beforeEach(() => {
    hardwareModule = new HardwareModule();
  });
  
  afterEach(async () => {
    await hardwareModule.cleanup();
  });
  
  test('should have correct name and version', () => {
    expect(hardwareModule.name).toBe('hardware');
    expect(hardwareModule.version).toBe('1.0.0');
  });
  
  test('should initialize without errors', async () => {
    await expect(hardwareModule.initialize()).resolves.not.toThrow();
  });
  
  test('should start monitoring', async () => {
    await hardwareModule.initialize();
    await expect(hardwareModule.start()).resolves.not.toThrow();
  });
  
  test('should stop monitoring', async () => {
    await hardwareModule.initialize();
    await hardwareModule.start();
    await expect(hardwareModule.stop()).resolves.not.toThrow();
  });
  
  test('should run diagnostics', async () => {
    await hardwareModule.initialize();
    const diagnostics = await hardwareModule.diagnose();
    
    expect(diagnostics).toHaveProperty('cpu');
    expect(diagnostics).toHaveProperty('gpu');
    expect(diagnostics).toHaveProperty('memory');
    expect(diagnostics).toHaveProperty('storage');
    expect(diagnostics).toHaveProperty('thermal');
  });
});