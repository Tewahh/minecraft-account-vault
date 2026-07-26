import { readClientId, getConfigPathForDisplay } from "./config";
import { signInWithMicrosoft, readEmailClaim } from "./msOAuth";
import { fetchXboxAndMinecraftProfile } from "./xboxAuth";

export interface MicrosoftSignInResult {
  microsoftEmail: string | null;
  gamertag: string | null;
  minecraftUsername: string;
  minecraftUuid: string;
  skinUrl: string | null;
}

export async function runMicrosoftSignIn(): Promise<MicrosoftSignInResult> {
  const clientId = await readClientId();
  if (!clientId) {
    throw new Error(
      `Microsoft sign-in isn't set up yet. Add your Azure app's client ID to ${getConfigPathForDisplay()} — see the README's "Microsoft sign-in setup" section.`
    );
  }

  const tokens = await signInWithMicrosoft(clientId);
  const { profile, gamertag } = await fetchXboxAndMinecraftProfile(tokens.accessToken);

  return {
    microsoftEmail: readEmailClaim(tokens.idToken),
    gamertag,
    minecraftUsername: profile.minecraftUsername,
    minecraftUuid: profile.minecraftUuid,
    skinUrl: profile.skinUrl,
  };
}

export async function isMicrosoftSignInConfigured(): Promise<boolean> {
  return (await readClientId()) !== null;
}
