export interface MinecraftProfile {
  minecraftUuid: string;
  minecraftUsername: string;
  skinUrl: string | null;
}

interface XblAuthResponse {
  Token: string;
  DisplayClaims: { xui: [{ uhs: string }] };
}

async function postJson<T>(url: string, body: unknown, extraHeaders: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...extraHeaders },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request to ${new URL(url).hostname} failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

/** Step 1: trade the Microsoft access token for an Xbox Live user token. */
async function authenticateXboxLive(msAccessToken: string): Promise<XblAuthResponse> {
  return postJson<XblAuthResponse>("https://user.auth.xboxlive.com/user/authenticate", {
    Properties: {
      AuthMethod: "RPS",
      SiteName: "user.auth.xboxlive.com",
      RpsTicket: `d=${msAccessToken}`,
    },
    RelyingParty: "http://auth.xboxlive.com",
    TokenType: "JWT",
  });
}

/** Step 2: trade the Xbox Live token for an XSTS token scoped to Minecraft Services. */
async function authenticateXsts(xblToken: string): Promise<XblAuthResponse> {
  try {
    return await postJson<XblAuthResponse>("https://xsts.auth.xboxlive.com/xsts/authorize", {
      Properties: { SandboxId: "RETAIL", UserTokens: [xblToken] },
      RelyingParty: "rp://api.minecraftservices.com/",
      TokenType: "JWT",
    });
  } catch (err) {
    // XSTS returns a structured XErr code for known account states (no Xbox
    // profile, region restriction, child account needing family consent).
    // Surface the common ones with a plain-language message.
    throw new Error(
      "Microsoft account couldn't be verified with Xbox Live. If this account has never " +
        "signed into Xbox/Minecraft before, or is a child account, that's the most likely cause."
    );
  }
}

/** Step 3: trade the XSTS token for a Minecraft Services access token. */
async function loginWithXbox(uhs: string, xstsToken: string): Promise<string> {
  const result = await postJson<{ access_token: string }>(
    "https://api.minecraftservices.com/authentication/login_with_xbox",
    { identityToken: `XBL3.0 x=${uhs};${xstsToken}` }
  );
  return result.access_token;
}

/** Step 4: fetch the actual Minecraft profile (username, uuid, skin). */
async function fetchMinecraftProfile(mcAccessToken: string): Promise<MinecraftProfile> {
  const res = await fetch("https://api.minecraftservices.com/minecraft/profile", {
    headers: { Authorization: `Bearer ${mcAccessToken}` },
  });

  if (res.status === 404) {
    throw new Error("This Microsoft account doesn't own Minecraft.");
  }
  if (!res.ok) {
    throw new Error(`Couldn't fetch the Minecraft profile (${res.status}).`);
  }

  const profile = (await res.json()) as {
    id: string;
    name: string;
    skins?: { url: string; state: string }[];
  };

  const activeSkin = profile.skins?.find((s) => s.state === "ACTIVE");

  return {
    minecraftUuid: profile.id,
    minecraftUsername: profile.name,
    skinUrl: activeSkin?.url ?? null,
  };
}

/** Fetch the Xbox gamertag — separate from the Minecraft profile call above. */
async function fetchGamertag(uhs: string, xstsToken: string): Promise<string | null> {
  try {
    const res = await fetch(
      "https://profile.xboxlive.com/users/me/profile/settings?settings=Gamertag",
      {
        headers: {
          Authorization: `XBL3.0 x=${uhs};${xstsToken}`,
          "x-xbl-contract-version": "3",
          Accept: "application/json",
        },
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      profileUsers: [{ settings: { id: string; value: string }[] }];
    };
    const gamertag = json.profileUsers?.[0]?.settings?.find((s) => s.id === "Gamertag")?.value;
    return gamertag ?? null;
  } catch {
    return null; // gamertag is a nice-to-have; never let it fail the whole sign-in
  }
}

export interface XboxAndMinecraftResult {
  profile: MinecraftProfile;
  gamertag: string | null;
}

/** Runs the full Xbox Live -> XSTS -> Minecraft Services chain. */
export async function fetchXboxAndMinecraftProfile(
  msAccessToken: string
): Promise<XboxAndMinecraftResult> {
  const xbl = await authenticateXboxLive(msAccessToken);
  const uhs = xbl.DisplayClaims.xui[0].uhs;

  const xsts = await authenticateXsts(xbl.Token);

  const mcAccessToken = await loginWithXbox(uhs, xsts.Token);

  const [profile, gamertag] = await Promise.all([
    fetchMinecraftProfile(mcAccessToken),
    fetchGamertag(uhs, xsts.Token),
  ]);

  return { profile, gamertag };
}
