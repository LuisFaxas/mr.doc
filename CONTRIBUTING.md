# Contributing to Mr.Doc

Thank you for your interest in contributing to Mr.Doc! This guide will help you get started.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/mrdoc.git`
3. Create a new branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes thoroughly
6. Commit your changes: `git commit -m "Add your feature description"`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Create a Pull Request

## Development Setup

### Prerequisites
- Node.js 18.x or later
- npm 9.x or later
- Windows 10/11
- Visual Studio Build Tools (for native modules)

### Installation
```bash
# Clone the repository
git clone https://github.com/mrdoc/mrdoc.git
cd mrdoc

# Install dependencies
npm install

# Run in development mode
npm run dev
```

## Code Style

- Use TypeScript for all new code
- Follow the existing code style
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### Linting
```bash
npm run lint
```

### Formatting
```bash
npm run format
```

## Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Run tests with: `npm test`

## Pull Request Guidelines

1. **Title**: Use a clear and descriptive title
2. **Description**: Explain what changes you've made and why
3. **Testing**: Describe how you tested your changes
4. **Screenshots**: Include screenshots for UI changes
5. **Breaking Changes**: Clearly note any breaking changes

## Module Development

When creating new diagnostic modules:

1. Extend the `DiagnosticModule` interface
2. Implement all required methods
3. Add module to `ModuleManager`
4. Create tests for your module
5. Update documentation

Example:
```typescript
export class MyModule extends EventEmitter implements DiagnosticModule {
  public readonly name = 'mymodule';
  public readonly version = '1.0.0';
  
  public async initialize(): Promise<void> {
    // Initialization logic
  }
  
  public async start(): Promise<void> {
    // Start monitoring
  }
  
  public async stop(): Promise<void> {
    // Stop monitoring
  }
  
  public async diagnose(): Promise<any> {
    // Run diagnostics
  }
  
  public async cleanup(): Promise<void> {
    // Cleanup resources
  }
}
```

## Reporting Issues

- Use the issue templates
- Provide detailed information
- Include system specifications
- Attach relevant logs
- Describe steps to reproduce

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Provide constructive feedback
- Focus on the code, not the person
- Help maintain a positive community

## License

By contributing to Mr.Doc, you agree that your contributions will be licensed under the MIT License.

## Questions?

Join our [Discord community](https://discord.gg/mrdoc) or open a discussion on GitHub.

Thank you for contributing!