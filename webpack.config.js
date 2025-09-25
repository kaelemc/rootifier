const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';
  
  return {
    entry: './src/index.ts',
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: [
            isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
            'css-loader',
            'postcss-loader',
          ],
        },
        {
          test: /\.ttf$/,
          type: 'asset/resource',
        },
      ],
    },
    resolve: {
      extensions: ['.ts', '.js'],
    },
    output: {
      filename: 'bundle.js',
      path: path.resolve(__dirname, 'dist'),
      clean: true,
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './src/index.html',
      }),
      new MonacoWebpackPlugin({
        languages: ['plaintext', 'shell'],
        features: [
          'bracketMatching',
          'clipboard',
          'coreCommands',
          'cursorUndo',
          'find',
          'format',
          'hover',
          'inspectTokens',
          'iPadShowKeyboard',
          'links',
          'suggest',
        ],
      }),
      ...(isProduction ? [
        new MiniCssExtractPlugin({
          filename: 'styles.css',
        }),
      ] : []),
    ],
    devServer: {
      static: './dist',
    },
  };
};