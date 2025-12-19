import { userAPI } from "../services/api";
import { useAuth } from "../../hooks/useAuth";

const FavoriteButton = ({ productId }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <button
      onClick={() => userAPI.toggleFavorite(productId)}
      className="absolute top-2 left-2 text-xl text-red-500"
    >
      ❤️
    </button>
  );
};

export default FavoriteButton;
