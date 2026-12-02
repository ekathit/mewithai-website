import js from '@eslint/js'
import globals from 'globals'
export default [
 { ignores:['node_modules/**','.local/**','dist/**','output/**','boring-boiler/**'] },
 { ...js.configs.recommended,files:['**/*.{js,mjs,jsx}'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:{...globals.browser,...globals.node},parserOptions:{ecmaFeatures:{jsx:true}}},rules:{...js.configs.recommended.rules,'no-unused-vars':['error',{args:'none',caughtErrors:'none',varsIgnorePattern:'^_'}],'no-empty':['error',{allowEmptyCatch:true}]} },
 // JSX component references are resolved by the React build; avoid core false positives.
 {files:['**/*.jsx'],rules:{'no-unused-vars':'off'}},
]
