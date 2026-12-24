/** Privacy policy, shown in the footer dialog and at /privacy (linked from the App Store). */
export default function PrivacyContent() {
  return (
    <>
      <section>
        <h3>Ce qui reste sur ton téléphone</h3>
        <p>
          Ce que tu arrêtes (taux de nicotine, drogues et régularité compris), tes raisons, tes motivations, ton journal du soir et les
          raisons d'une rechute sont enregistrés uniquement sur ton téléphone. BecomeSober ne les
          reçoit jamais et ne peut pas les lire. Ils peuvent être inclus dans la sauvegarde de ton
          téléphone (iCloud par exemple) si tu l'as activée.
        </p>
      </section>

      <section>
        <h3>Sans compte</h3>
        <p>
          Le compteur, le journal et les rappels fonctionnent sans compte. Pour compter les
          téléchargements, l'app envoie à son lancement un identifiant aléatoire, le type de
          téléphone (iOS ou Android) et sa version. Cet identifiant n'est relié ni à toi, ni à ton
          compte.
        </p>
      </section>

      <section>
        <h3>« On en parle ? »</h3>
        <p>
          Si tu choisis de nous écrire, tes messages sont envoyés à BecomeSober et lus par les
          membres de l'équipe qui répondent. Cette conversation est anonyme : elle n'est reliée ni à
          ton nom, ni à ton compte, ni à ton parcours. Comme tes messages peuvent parler de ta santé,
          ils ne sont enregistrés que parce que tu décides de les envoyer, et ils sont chiffrés. Avec
          elle est gardé le jeton de notification de ton appareil, si tu l'autorises, pour te
          prévenir d'une réponse.
        </p>
        <p>
          Tu peux supprimer la conversation à tout moment depuis l'app. Sinon elle est effacée 90
          jours après le dernier message. Ce n'est pas un service d'urgence : en cas de danger,
          appelle le 15.
        </p>
      </section>

      <section>
        <h3>Avec un compte, pour tes amis</h3>
        <p>
          Si tu crées un compte, BecomeSober enregistre ton adresse e-mail (ou celle fournie par
          « Se connecter avec Apple », qui peut être masquée, et ton nom si tu le transmets), ton
          pseudo, ta photo de profil si tu en ajoutes une, ta liste d'amis, les personnes que tu bloques et la date depuis laquelle
          tu es sobre. Cette date n'est montrée qu'aux amis que tu as acceptés. Comme elle peut
          renseigner sur ta santé, elle n'est enregistrée qu'avec ton accord, donné en créant ton
          compte, que tu peux retirer en le supprimant.
        </p>
        <p>
          Aucune mesure n'est faite sur les addictions ou les rechutes. Rien n'est vendu ni utilisé à
          des fins publicitaires.
        </p>
      </section>

      <section>
        <h3>Notifications</h3>
        <p>
          Le rappel de 17 h est programmé par ton téléphone lui-même. Si tu as un compte et que tu
          autorises les notifications, l'app enregistre aussi le jeton de notification de ton
          appareil pour te transmettre les demandes d'ami et les messages de soutien. Tes amis ne
          sont prévenus d'un moment difficile que si tu le choisis.
        </p>
      </section>

      <section>
        <h3>Services tiers</h3>
        <p>
          Les e-mails de connexion sont envoyés via Resend et les notifications via Expo,
          Apple et Google. Les données sont hébergées par OVH, dans l'Union européenne, et les échanges avec l'app passent par le réseau de Cloudflare.
        </p>
      </section>

      <section>
        <h3>Cookies</h3>
        <p>
          Le site n'utilise ni mesure d'audience, ni cookie publicitaire. Seuls des cookies
          techniques sont déposés : la session de connexion et la protection des formulaires.
        </p>
      </section>

      <section>
        <h3>Tes droits</h3>
        <p>
          Tu peux supprimer ton compte et ses données à tout moment depuis l'app (Réglages →
          Supprimer mon compte), et effacer ce qui est sur ton téléphone (Réglages → Tout effacer).
          Pour toute demande d'accès, de rectification ou de suppression, écris à{' '}
          <a href="mailto:contact@juleslofficial.fr">contact@juleslofficial.fr</a>. Tu peux aussi
          saisir la{' '}
          <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">
            CNIL ↗
          </a>
          .
        </p>
      </section>
    </>
  )
}
