"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

export default function Home() {
  const { data, error } = useSWR(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd",
    fetcher,
    { refreshInterval: 15000 }
  );

  const coins = data ?? [];


  const prevPrices = useRef({});
  const [anim, setAnim] = useState({});

  useEffect(() => {
    if (!coins.length) return;

    const newAnim = {};

    coins.forEach((coin) => {
      const oldPrice = prevPrices.current[coin.id];

      if (oldPrice !== undefined) {
        if (coin.current_price > oldPrice) newAnim[coin.id] = "up";
        else if (coin.current_price < oldPrice) newAnim[coin.id] = "down";
      }

      prevPrices.current[coin.id] = coin.current_price;
    });

    setAnim(newAnim);

    const timer = setTimeout(() => setAnim({}), 1200);
    return () => clearTimeout(timer);
  }, [coins]);

  if (!data) return <p style={{ textAlign: "center" }}>Loading...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>Error loading data ❌</p>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Crypto Dashboard 💰 by Meini</h1>

      {/* DESKTOP TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Coin</th>
              <th className={styles.th}>Price</th>
              <th className={styles.th}>Market Cap</th>
              <th className={styles.th}>24h Change</th>
            </tr>
          </thead>

          <tbody>
            {coins.map((coin) => {
              const change = coin.price_change_percentage_24h ?? 0;

              return (
                <tr key={coin.id} className={styles.tr}>
                  <td className={styles.td}>
                    <div className={styles.coin}>
                      <img src={coin.image} alt={coin.name} />
                      <div>
                        {coin.name}
                        <span className={styles.symbol}>
                          {coin.symbol.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td
                    className={`${styles.td} ${
                      anim[coin.id] === "up"
                        ? styles.up
                        : anim[coin.id] === "down"
                        ? styles.down
                        : ""
                    }`}
                  >
                    ${coin.current_price}
                  </td>

                  <td className={styles.td}>
                    ${coin.market_cap?.toLocaleString() ?? 0}
                  </td>

                  <td
                    className={`${styles.td} ${
                      change > 0 ? styles.up : styles.down
                    }`}
                  >
                    {change.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* MOBILE CARDS */}
        <div className={styles.mobileList}>
          {coins.map((coin) => {
            const change = coin.price_change_percentage_24h ?? 0;

            return (
              <div key={coin.id} className={styles.card}>
                <div className={styles.left}>
                  <img src={coin.image} className={styles.img} alt={coin.name} />

                  <div>
                    <div className={styles.name}>{coin.name}</div>
                    <div className={styles.symbolMobile}>
                      {coin.symbol.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div>
                  <div
                    className={`${styles.price} ${
                      anim[coin.id] === "up"
                        ? styles.up
                        : anim[coin.id] === "down"
                        ? styles.down
                        : ""
                    }`}
                  >
                    ${coin.current_price}
                  </div>
                  <div style={{ color: change > 0 ? "#22c55e" : "#ef4444" }}>
                    {change.toFixed(2)}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}