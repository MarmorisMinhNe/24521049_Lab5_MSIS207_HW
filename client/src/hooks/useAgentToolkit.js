// Homework 2: register the 3 typed tools; unregister them all on unmount
import { useEffect } from 'react';
import { getModelContext } from '../agent/modelContext';
import { buildAgentTools } from '../agent/webmcpRegistry';
import { useAppDispatch } from '../context/AppProvider';

export function useAgentToolkit() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const modelContext = getModelContext(); // guard: 'modelContext' in navigator (or dev shim)
    if (!modelContext) return;

    const tools = buildAgentTools(dispatch);
    tools.forEach(tool => modelContext.registerTool(tool));

    return () => tools.forEach(tool => modelContext.unregisterTool(tool.name));
  }, [dispatch]);
}
