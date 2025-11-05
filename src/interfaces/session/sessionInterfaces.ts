interface IChannel {
  id: number;
}

export interface IUserData {
  id: number;
  email: string;
  Channels?: IChannel[] | number[] | null;
  role?: string;
  source?: "local" | "large_trader" | "maxx_merghetti";
}

export interface IAuthCredentials {
  email: string;
  password: string;
  googleid?: string; // Opcional, ya que en `createFormData` se maneja como una posible propiedad
}
