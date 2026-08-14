"use client";

import { useEffect, useRef, useState } from "react";
import mqtt from "mqtt";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { keyframes, styled } from "@mui/material/styles";
import { clock, type CommandPayload, type HouseConfig, type TelemetryPayload } from "@solar-microgrid/shared";

const MQTT_WS_URL = process.env.NEXT_PUBLIC_MQTT_WS_URL ?? "ws://localhost:8888";
// server publishes telemetry every 1s — a few missed ticks in a row means disconnected
const OFFLINE_THRESHOLD_MS = 3000;

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

const colors = {
  wall: "#AEB8A9",
  wallDeep: "#97A292",
  plate: "#F5F3ED",
  plateEdge: "#D6D2C4",
  ink: "#1E221B",
  muted: "#5D6455",
  lcd: "#0F3247",
  lcdDim: "rgba(134,232,208,.13)",
  lcdLit: "#86E8D0",
  amber: "#E09A26",
};

const fontNarrow = "var(--font-archivo-narrow), sans-serif";
const fontBody = "var(--font-archivo), system-ui, sans-serif";
const fontMono = "var(--font-azeret-mono), monospace";

const RockerButton = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== "live",
})<{ live?: boolean }>({
  flex: "1 1 62px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 6,
  padding: "4px 2px",
  borderRadius: 4,
  fontFamily: fontBody,
  "&.Mui-focusVisible": {
    outline: `2px solid ${colors.lcd}`,
    outlineOffset: 2,
  },
});

const Slot = styled("span")({
  width: 42,
  height: 62,
  borderRadius: 4,
  padding: 3,
  background: "#DFDBCD",
  boxShadow: "inset 0 2px 4px rgba(30,34,27,.28)",
  display: "block",
});

const Paddle = styled("span", {
  shouldForwardProp: (prop) => prop !== "live",
})<{ live?: boolean }>(({ live }) => ({
  display: "block",
  width: "100%",
  height: "100%",
  borderRadius: 3,
  background: live
    ? "linear-gradient(0deg, #FFFDF7 0%, #E4E0D3 100%)"
    : "linear-gradient(180deg, #FFFDF7 0%, #E4E0D3 100%)",
  transformOrigin: "top",
  transform: live ? "translateY(3px) scaleY(.97)" : "none",
  boxShadow: live
    ? "0 1px 0 rgba(30,34,27,.22), inset 0 8px 10px rgba(30,34,27,.1)"
    : "0 3px 0 rgba(30,34,27,.18), inset 0 -6px 8px rgba(30,34,27,.06)",
  transition: "transform .16s ease, box-shadow .16s ease, background .16s ease",
  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
}));

export default function HouseView({ house }: { house: HouseConfig }) {
  const { spec, rooms } = house;

  const [on, setOn] = useState(() => new Set(house.initialOn ?? []));
  const [reading, setReading] = useState<TelemetryPayload | null>(null);
  const soc = reading?.soc ?? house.initialSoc ?? 70;

  // House state is owned by the server's HouseSimulator now — this ref just
  // holds the live MQTT connection so `toggle` can publish to it.
  const clientRef = useRef<mqtt.MqttClient | null>(null);

  // Tracks when telemetry last arrived, independent of React state, so the
  // staleness poll below can read it every second without retriggering the effect.
  const lastUpdateRef = useRef<number>(Date.now());
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const telemetryTopic = `houses/${house.id}/telemetry`;
    lastUpdateRef.current = Date.now();

    const client = mqtt.connect(MQTT_WS_URL);
    clientRef.current = client;

    client.on("connect", () => {
      client.subscribe(telemetryTopic);
    });

    client.on("message", (topic, message) => {
      if (topic !== telemetryTopic) return;
      const payload: TelemetryPayload = JSON.parse(message.toString());
      setReading(payload);
      lastUpdateRef.current = payload.timestamp;
      setIsOffline(false);
    });

    const staleCheck = setInterval(() => {
      setIsOffline(Date.now() - lastUpdateRef.current > OFFLINE_THRESHOLD_MS);
    }, 1000);

    return () => {
      clearInterval(staleCheck);
      client.end(true);
    };
  }, [house.id]);

  const toggle = (id: string) => {
    const action: CommandPayload["action"] = on.has(id) ? "OFF" : "ON";

    // Only the client that flips a switch knows which appliance it touched —
    // a real inverter only reports aggregate load, not per-appliance identity —
    // so `on` is owned here, not synced back from telemetry.
    setOn((prev) => {
      const next = new Set(prev);
      if (action === "ON") next.add(id);
      else next.delete(id);
      return next;
    });

    const payload: CommandPayload = { applianceId: id, action };
    clientRef.current?.publish(`houses/${house.id}/command`, JSON.stringify(payload));
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        px: { xs: 2, sm: 2.5 },
        py: { xs: 3.5, sm: 4.5 },
        pb: { xs: 5, sm: 6 },
        background: `radial-gradient(120% 90% at 50% 0%, ${colors.wall} 0%, ${colors.wallDeep} 100%)`,
        color: colors.ink,
        fontFamily: fontBody,
      }}
    >
      <Stack
        direction="row"
        sx={{
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 2.5,
          maxWidth: 1080,
          mx: "auto",
          mb: 3.25,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontFamily: fontNarrow,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              fontSize: 11,
              fontWeight: 600,
              color: colors.muted,
              mb: 0.5,
            }}
          >
            {house.houseNumber} · {house.location}
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontFamily: fontNarrow,
              fontSize: { xs: 26, sm: 38 },
              fontWeight: 700,
              letterSpacing: "-0.01em",
              m: 0,
            }}
          >
            {house.ownerName}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2.75}>
          {[
            ["Inverter", spec.inverter],
            ["Panel", `${spec.array} W`],
            ["Battery", `${(spec.batteryWh / 1000).toFixed(1)} kWh`],
          ].map(([dt, dd]) => (
            <Box key={dt}>
              <Typography
                sx={{
                  fontFamily: fontNarrow,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  fontSize: 10,
                  color: colors.muted,
                }}
              >
                {dt}
              </Typography>
              <Typography sx={{ fontFamily: fontMono, fontSize: 13, mt: 0.25 }}>{dd}</Typography>
            </Box>
          ))}
        </Stack>
      </Stack>

      <Box
        sx={{
          maxWidth: 1080,
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr" },
          gap: 3.25,
          alignItems: "start",
          opacity: isOffline ? 0.55 : 1,
          transition: "opacity .4s ease",
        }}
      >
        <Box
          component="section"
          aria-label="Switch board"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
            gap: 2.25,
            order: { xs: 2, md: 1 },
          }}
        >
          {rooms.map((r) => (
            <Paper
              key={r.room}
              variant="outlined"
              sx={{
                background: `linear-gradient(180deg, ${colors.plate} 0%, #EBE8DE 100%)`,
                borderRadius: "6px",
                borderColor: colors.plateEdge,
                p: "14px 14px 16px",
                boxShadow: "0 10px 20px rgba(30,34,27,.16), inset 0 1px 0 #fff",
              }}
            >
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  borderBottom: `1px solid ${colors.plateEdge}`,
                  pb: 1,
                  mb: 1.5,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: fontNarrow,
                    textTransform: "uppercase",
                    letterSpacing: "0.16em",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {r.room}
                </Typography>
                <Typography sx={{ fontFamily: fontMono, fontSize: 10, color: colors.muted }}>
                  {r.circuit}
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.25 }}>
                {r.appliances.map((a) => {
                  const live = on.has(a.id) && !reading?.cutoff;
                  return (
                    <RockerButton
                      key={a.id}
                      live={live}
                      onClick={() => toggle(a.id)}
                      aria-pressed={live}
                      disabled={reading?.cutoff}
                    >
                      <Slot>
                        <Paddle live={live} />
                      </Slot>
                      <Typography
                        sx={{
                          fontFamily: fontNarrow,
                          fontSize: 11,
                          lineHeight: 1.15,
                          textAlign: "center",
                          fontWeight: 600,
                        }}
                      >
                        {a.name}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: fontMono,
                          fontSize: 10,
                          color: live ? colors.amber : colors.muted,
                          fontWeight: live ? 700 : 400,
                          transition: "color .16s ease",
                        }}
                      >
                        {a.w} W
                      </Typography>
                    </RockerButton>
                  );
                })}
              </Stack>
            </Paper>
          ))}
        </Box>

        <Box
          component="section"
          aria-label="Inverter"
          sx={{ position: { md: "sticky" }, top: { md: 20 }, order: { xs: 1, md: 2 } }}
        >
          <Box
            sx={{
              background: "linear-gradient(165deg, #3A403A 0%, #23281F 100%)",
              borderRadius: "10px",
              p: 2,
              boxShadow: "0 18px 34px rgba(20,24,18,.36), inset 0 1px 0 rgba(255,255,255,.08)",
            }}
          >
            <Box
              sx={{
                background: colors.lcd,
                color: colors.lcdLit,
                borderRadius: "4px",
                p: "16px 16px 14px",
                fontFamily: fontMono,
                boxShadow: "inset 0 0 24px rgba(0,0,0,.5)",
              }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", fontSize: 10, letterSpacing: "0.1em", opacity: 0.8 }}
              >
                <span>{reading ? clock(reading.hour) : "--:--"}</span>
                <Box
                  component="span"
                  sx={isOffline ? { animation: `${blink} 1s ease-in-out infinite`, color: colors.amber } : undefined}
                >
                  {isOffline
                    ? "OFFLINE"
                    : reading?.cutoff
                      ? "CUT OFF"
                      : reading && reading.netW > 0
                        ? "CHARGING"
                        : reading
                          ? "DISCHARGING"
                          : ""}
                </Box>
              </Stack>

              <Stack direction="row" sx={{ alignItems: "baseline", gap: 0.5, my: "6px 10px" }}>
                <Typography
                  component="span"
                  sx={{
                    fontSize: 62,
                    fontWeight: 700,
                    lineHeight: 0.9,
                    letterSpacing: "-0.03em",
                    textShadow: "0 0 18px currentColor",
                  }}
                >
                  {Math.round(soc)}
                </Typography>
                <Typography component="span" sx={{ fontSize: 18, opacity: 0.7 }}>
                  %
                </Typography>
              </Stack>

              <Box
                role="img"
                aria-label={`Battery ${Math.round(soc)} percent`}
                sx={{ display: "flex", gap: "3px", mb: 1.75 }}
              >
                {Array.from({ length: 10 }, (_, i) => {
                  const lit = i * 10 < soc;
                  return (
                    <Box
                      key={i}
                      sx={{
                        flex: 1,
                        height: 14,
                        borderRadius: "1px",
                        background: lit ? colors.lcdLit : colors.lcdDim,
                        boxShadow: lit ? `0 0 6px ${colors.lcdLit}80` : "none",
                      }}
                    />
                  );
                })}
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px 14px" }}>
                {(
                  [
                    ["Panel", `${reading?.panelW ?? 0} W`],
                    ["Load", `${reading?.loadW ?? 0} W`],
                    ["Net", reading ? `${reading.netW > 0 ? "+" : ""}${reading.netW} W` : "0 W"],
                    ["Cloud", `${Math.round((reading?.cloud ?? 1) * 100)}%`],
                    ["Stored", `${Math.round(reading?.storedWh ?? 0)} Wh`],
                    ["Curtailed", `${Math.round(reading?.curtailedWh ?? 0)} Wh`],
                  ] as const
                ).map(([dt, dd]) => (
                  <Box key={dt}>
                    <Typography
                      sx={{ fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.6 }}
                    >
                      {dt}
                    </Typography>
                    <Typography sx={{ fontSize: 15, fontWeight: 500, mt: "1px" }}>{dd}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
