import { useAuth as useBaseAuth } from "../contexts/authContext";

export default function useAuth() {
  const base = useBaseAuth() || {};
  return {
    ...base,
    authLoading: base.loading ?? false,
  };
}

export { useAuth };

