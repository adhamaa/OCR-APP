# Contributing to OCR App

## Development Workflow

1. **Fork and clone the repository**
2. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow TypeScript best practices
   - Maintain consistent code style
   - Add comments for complex logic

4. **Test your changes**
   - Test both frontend and backend
   - Verify file uploads work with various formats
   - Check error handling

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **Push and create a pull request**

## Code Style

- Use TypeScript for type safety
- Follow existing code structure
- Use meaningful variable names
- Add JSDoc comments for functions
- Keep functions small and focused

## Testing Checklist

- [ ] Frontend loads without errors
- [ ] File upload works
- [ ] OCR processing completes successfully
- [ ] Results display correctly
- [ ] History shows previous uploads
- [ ] Copy to clipboard works
- [ ] Error messages display properly
- [ ] Mobile responsive design works

## Areas for Improvement

- Add unit tests
- Add integration tests
- Implement user authentication
- Add file deletion functionality
- Support more file formats
- Improve OCR accuracy
- Add batch processing
- Implement progress indicators
- Add export functionality (CSV, JSON)
- Improve error handling

## Questions?

Feel free to open an issue for discussion!
