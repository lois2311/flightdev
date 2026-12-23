# EtapasOT

Barra de etapas del ciclo de vida de una orden de trabajo en Nexo Taller.

- Las cinco etapas, en este orden y con estos nombres: Recepción, Diagnóstico, Cotización, Reparación, Entrega (no hay control de calidad aparte: la revisión va incluida en cada arreglo). No agregues etapas por taller; los subestados (esperando repuesto, esperando aprobación) van como `Badge` al lado.
- `is-done` en las etapas pasadas, `is-current` + `aria-current="step"` en la actual. El `aria-label` del `<ol>` dice la etapa y "n de 6".
- Usa `accent`: en FleetTrack (mantenimientos enviados al taller) se vuelve azul con `data-product="fleettrack"`.
