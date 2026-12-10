

module.exports = function ({ types: t }) {
  return {
    name: 'babel-plugin-strip-logs',
    visitor: {
      CallExpression(path, state) {
        const { node } = path;

        // Check if this is a console method call
        if (
          t.isMemberExpression(node.callee) &&
          t.isIdentifier(node.callee.object, { name: 'console' }) &&
          t.isIdentifier(node.callee.property)
        ) {
          const methodName = node.callee.property.name;
          const logLevel = state.opts.logLevel !== undefined
            ? parseInt(state.opts.logLevel, 10)
            : 0;

          // Determine which console methods to strip based on log level
          let shouldStrip = false;

          switch (methodName) {
            case 'log':
            case 'debug':
              // Strip log/debug for levels < 4
              shouldStrip = logLevel < 4;
              break;
            case 'info':
              // Strip info for levels < 3
              shouldStrip = logLevel < 3;
              break;
            case 'warn':
              // Strip warn for levels < 2
              shouldStrip = logLevel < 2;
              break;
            case 'error':
              shouldStrip = logLevel < 1;
              break;
            default:
              // For other console methods, strip if level < 4
              shouldStrip = logLevel < 4;
              break;
          }

          if (shouldStrip) {
            // Remove the console call
            // If it's a standalone expression statement, remove the entire statement
            if (path.parentPath.isExpressionStatement()) {
              path.parentPath.remove();
            } else {
              // If it's part of an expression, replace with undefined
              path.replaceWith(t.identifier('undefined'));
            }
          }
        }
      },
    },
  };
};
