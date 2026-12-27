<script setup lang="ts">
  /**
   * La portada nace del logo: UBKN se abre por su corte y lo que va en medio lo cruza, como UNBROKEN.
   * Las mitades se separan una sola vez, al llegar. Quien pide menos movimiento ya las ve abiertas.
   */
</script>

<template>
  <div class="corte">
    <div class="relative">
      <div class="corte-arriba" aria-hidden="true">
        <svg viewBox="73.31 201.48 364.78 41.07" fill="currentColor" class="absolute bottom-full left-0 block w-full">
          <path d="M73.31 201.48H84.58V242.55H73.31zM140.17 201.48H151.24V242.55H140.17zM172.13 201.48H218.53A24.38 25.02 0 0 1 237.23 242.55H221.87A15.96 15.95 0 0 0 215.81 211.8H183.22V242.55H172.13zM262.86 201.48H273.97V242.55H262.86zM327.64 201.48L342.12 201.48L301.05 242.55L286.57 242.55zM358.61 201.48L373.56 201.48L397.65 242.55L385.42 242.55L369.78 216.15L369.78 242.55L358.61 242.55zM426.98 201.48H438.09V242.55H426.98z" />
        </svg>
      </div>
      <div class="corte-abajo" aria-hidden="true">
        <svg viewBox="73.31 269.8 364.78 39.5" fill="currentColor" class="absolute top-full left-0 block w-full">
          <path d="M73.31 269.8V272.26A38.97 36.93 0 0 0 151.24 272.26V269.8H140.17V272.87A27.8 26.35 0 0 1 84.58 272.87V269.8zM172.13 269.8H183.22V296.47H216.14A20.78 19.72 0 0 0 235.6 269.8H247.06A32.2 29.75 0 0 1 215.8 306.75H172.13zM262.86 269.8H273.97V306.75H262.86zM305.74 269.8L319.41 269.8L344.82 306.75L330.64 306.75zM358.61 269.8H369.78V306.75H358.61zM401.56 269.8L413.61 269.8L426.98 292.3L426.98 269.8L438.09 269.8L438.09 306.75L423.29 306.75z" />
        </svg>
      </div>
      <div class="corte-centro"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
  /* Lo alto de cada mitad es una parte fija de su ancho. */
  .corte {
    padding-block: 11.26% 10.83%;
  }
  .corte-arriba,
  .corte-abajo {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .corte-arriba {
      animation: abre-arriba 1s cubic-bezier(0.16, 1, 0.3, 1) 150ms backwards;
    }
    .corte-abajo {
      animation: abre-abajo 1s cubic-bezier(0.16, 1, 0.3, 1) 150ms backwards;
    }
    .corte-centro {
      animation: cruza 900ms cubic-bezier(0.16, 1, 0.3, 1) 250ms backwards;
    }
  }
  @keyframes abre-arriba {
    from {
      transform: translateY(46%);
    }
  }
  @keyframes abre-abajo {
    from {
      transform: translateY(-46%);
    }
  }
  @keyframes cruza {
    from {
      clip-path: inset(50% 0);
      opacity: 0;
    }
    to {
      clip-path: inset(0);
      opacity: 1;
    }
  }
</style>
