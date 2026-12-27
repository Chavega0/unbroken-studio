<script setup lang="ts">
  import { usePasswordChange, useProfile, useSocialLinks } from '@ghl/clientportal-elements/account'
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { reactive, ref, watch } from 'vue'
  import { toast } from 'vue-sonner'

  import { navigateTo } from '#imports'

  import { telefono } from '@/assets/fechas'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { signInPath } from '@/lib/clientportal'

  /** Nombre, WhatsApp y contraseña. */
  const { member, signOut } = useMember()
  const { profile, saveProfile, saving } = useProfile()
  const { socials, saveSocialLinks, saving: guardandoTel } = useSocialLinks()
  const { validate, changePassword, pending } = usePasswordChange()

  const nombre = ref('')
  const tel = ref('')
  const errorTel = ref<string | null>(null)
  watch(profile, p => { if (p) nombre.value = p.fullName }, { immediate: true })
  watch(socials, s => { if (s) tel.value = s.phone }, { immediate: true })

  async function guarda() {
    const bien = tel.value.trim() ? telefono(tel.value) : ''
    errorTel.value = bien === null || (bien && !bien.startsWith('+52')) ? 'Escribe los diez dígitos de tu número de México.' : null
    if (errorTel.value) return
    try {
      if (nombre.value.trim() && nombre.value !== profile.value?.fullName) await saveProfile({ fullName: nombre.value.trim() })
      if (bien !== null && bien.slice(3) !== (socials.value?.phone ?? '')) await saveSocialLinks({ phoneCountry: 'MX', phone: bien.slice(3), phoneVisible: false })
      toast('Guardamos tus datos.')
    } catch {
      toast('No se pudieron guardar tus datos. Vuelve a intentar.')
    }
  }

  const cambia = ref(false)
  const clave = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const errorClave = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
  async function cambiaClave() {
    const mal = validate(clave)
    errorClave.currentPassword = mal.currentPassword ? 'Escribe tu contraseña de hoy.' : ''
    errorClave.newPassword = mal.newPassword ? 'Usa ocho caracteres o más, con mayúscula, minúscula, número y símbolo.' : ''
    errorClave.confirmPassword = mal.confirmPassword ? 'Escribe la misma contraseña.' : ''
    if (Object.keys(mal).length) return
    try {
      await changePassword(clave)
      Object.assign(clave, { currentPassword: '', newPassword: '', confirmPassword: '' })
      cambia.value = false
      toast('Cambiamos tu contraseña.')
    } catch {
      errorClave.currentPassword = 'No se pudo cambiar. Revisa tu contraseña de hoy.'
    }
  }

  async function sale() {
    try {
      await signOut()
      await navigateTo(signInPath())
    } catch {
      toast('No se pudo cerrar tu sesión. Vuelve a intentar.')
    }
  }
</script>

<template>
  <div>
    <form class="grid gap-5" @submit.prevent="guarda">
      <FormField v-slot="{ id }" label="Nombre"><Input :id="id" v-model="nombre" autocomplete="name" /></FormField>
      <FormField v-slot="{ id, describedBy, invalid }" label="WhatsApp" :error="errorTel"><Input :id="id" v-model="tel" type="tel" inputmode="tel" autocomplete="tel" :aria-describedby="describedBy" :aria-invalid="invalid" /></FormField>
      <Text size="sm" tone="muted">Tu correo es {{ member?.email }}.</Text>
      <Button type="submit" class="justify-self-start" :disabled="saving || guardandoTel">Guardar</Button>
    </form>
    <form v-if="cambia" class="border-border mt-8 grid gap-5 border-t pt-8" @submit.prevent="cambiaClave">
      <FormField v-slot="{ id, describedBy, invalid }" label="Contraseña de hoy" :error="errorClave.currentPassword"><Input :id="id" v-model="clave.currentPassword" type="password" autocomplete="current-password" :aria-describedby="describedBy" :aria-invalid="invalid" /></FormField>
      <FormField v-slot="{ id, describedBy, invalid }" label="Contraseña nueva" :error="errorClave.newPassword"><Input :id="id" v-model="clave.newPassword" type="password" autocomplete="new-password" :aria-describedby="describedBy" :aria-invalid="invalid" /></FormField>
      <FormField v-slot="{ id, describedBy, invalid }" label="Escríbela otra vez" :error="errorClave.confirmPassword"><Input :id="id" v-model="clave.confirmPassword" type="password" autocomplete="new-password" :aria-describedby="describedBy" :aria-invalid="invalid" /></FormField>
      <Button type="submit" class="justify-self-start" :disabled="pending">Cambiar contraseña</Button>
    </form>
    <div class="mt-6 flex flex-wrap gap-x-6">
      <Button v-if="!cambia" variant="link" class="h-auto min-h-11 px-0" @click="cambia = true">Cambiar mi contraseña</Button>
      <Button variant="link" class="h-auto min-h-11 px-0" @click="sale">Cerrar sesión</Button>
      <Button variant="link" class="h-auto min-h-11 px-0" as-child><NuxtLink to="/borrar-cuenta">Borrar mi cuenta</NuxtLink></Button>
    </div>
  </div>
</template>
