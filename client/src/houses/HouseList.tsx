"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { HouseConfig } from "@solar-microgrid/shared";

export default function HouseList({ houses }: { houses: HouseConfig[] }) {
  return (
    <Box
      sx={{
        maxWidth: 1080,
        mx: "auto",
        px: { xs: 2, sm: 3 },
        py: { xs: 4, sm: 6 },
      }}
    >
      <Typography
        component="p"
        sx={{
          textTransform: "uppercase",
          letterSpacing: "0.18em",
          fontSize: 11,
          fontWeight: 600,
          color: "text.secondary",
          mb: 0.5,
        }}
      >
        Microgrid fleet
      </Typography>
      <Typography
        component="h1"
        sx={{
          fontSize: { xs: 28, sm: 34 },
          fontWeight: 700,
          letterSpacing: "-0.01em",
          mb: { xs: 3, sm: 4 },
        }}
      >
        Houses on the network
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
          },
          gap: 2.5,
        }}
      >
        {houses.map((house) => (
          <Card key={house.id} variant="outlined" sx={{ borderRadius: 3 }}>
            <CardActionArea
              component={Link}
              href={`/houses/${house.id}`}
              sx={{ height: "100%", alignItems: "stretch" }}
            >
              <CardContent>
                <Typography
                  sx={{
                    textTransform: "uppercase",
                    letterSpacing: "0.14em",
                    fontSize: 10,
                    fontWeight: 600,
                    color: "text.secondary",
                  }}
                >
                  {house.houseNumber} · {house.location}
                </Typography>
                <Typography
                  component="h2"
                  sx={{ fontSize: 20, fontWeight: 700, mt: 0.5, mb: 1.5 }}
                >
                  {house.ownerName}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                  <Chip size="small" label={house.spec.inverter} />
                  <Chip size="small" label={`${house.spec.array} W array`} />
                  <Chip
                    size="small"
                    label={`${(house.spec.batteryWh / 1000).toFixed(1)} kWh`}
                  />
                </Stack>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
