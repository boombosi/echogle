import { createRoot } from 'react-dom/client'
import { DictProvider } from './context/DictContext'
import './index.css'
import App from './App'

// 应用入口，负责初始化 React 渲染
createRoot(document.getElementById('root')!).render(
  <DictProvider>
    <App />
  </DictProvider>
)
