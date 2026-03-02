const DISPOSABLE_EMAIL_DOMAINS = [
  '10minutemail.com', '10minutemail.net', '10minmail.com', '20minutemail.com',
  '33mail.com', 'anonymbox.com', 'armyspy.com', 'binkmail.com', 'brefmail.com',
  'burnermail.io', 'byom.de', 'cko.kr', 'clipmail.eu', 'crazymailing.com',
  'cuvox.de', 'dacoolest.com', 'despam.it', 'despammed.com', 'devnullmail.com',
  'discard.email', 'discardmail.com', 'discardmail.de', 'disposable.com',
  'disposableaddress.com', 'disposableemailaddresses.com', 'disposableinbox.com',
  'disposablemailbox.net', 'disposeamail.com', 'disposemail.com', 'dispostable.com',
  'dm.w3internet.co.uk', 'dodgeit.com', 'dodgit.com', 'dodgit.org', 'dontreg.com',
  'dontsendmespam.de', 'dropmail.me', 'dumpmail.de', 'dumpyemail.com',
  'e4ward.com', 'emaildrop.io', 'emailfake.com', 'emailigo.de', 'emailmiser.com',
  'emailondeck.com', 'emailsensei.com', 'emailtemporanea.com', 'emailtemporanea.net',
  'emailtemporar.ro', 'emailthe.net', 'emailtmp.com', 'emailto.de', 'emailwarden.com',
  'emailxfer.com', 'emz.net', 'enterto.com', 'ephemail.net', 'ero-tube.org',
  'etranquil.com', 'etranquil.net', 'etranquil.org', 'evopo.com', 'explodemail.com',
  'fakeinbox.com', 'fakemailgenerator.com', 'fakemail.net', 'fastacura.com',
  'fastchevy.com', 'fastchrysler.com', 'fastkawasaki.com', 'fastmazda.com',
  'fastmitsubishi.com', 'fastnissan.com', 'fastsubaru.com', 'fastsuzuki.com',
  'fasttoyota.com', 'fastyamaha.com', 'filzmail.com', 'fixmail.tk', 'flyspam.com',
  'frapmail.com', 'friendlymail.co.uk', 'fuckingduh.com', 'fudgerub.com',
  'garliclife.com', 'geronra.com', 'getairmail.com', 'getmails.eu', 'getnada.com',
  'getonemail.com', 'getonemail.net', 'ghosttexter.de', 'gishpuppy.com',
  'goemailgo.com', 'gorillaswithdirtyarmpits.com', 'gotmail.com', 'gotmail.net',
  'gotmail.org', 'gowikibooks.com', 'gowikicampus.com', 'gowikicars.com',
  'gowikifilms.com', 'gowikigames.com', 'gowikimusic.com', 'gowikinetwork.com',
  'gowikitravel.com', 'gowikitv.com', 'grandmamail.com', 'grandmasmail.com',
  'great-host.in', 'greensloth.com', 'grr.la', 'gsrv.co.uk', 'guerrillamail.biz',
  'guerrillamail.com', 'guerrillamail.de', 'guerrillamail.info', 'guerrillamail.net',
  'guerrillamail.org', 'guerrillamailblock.com', 'gustr.com', 'haltospam.com',
  'harakirimail.com', 'hartbot.de', 'hatespam.org', 'hellodream.mobi', 'hidemail.de',
  'hidzz.com', 'hmamail.com', 'hochsitze.com', 'hotpop.com', 'hulapla.de',
  'ieatspam.eu', 'ieatspam.info', 'ieh-mail.de', 'ihateyoualot.info', 'iheartspam.org',
  'imails.info', 'imgof.com', 'imgv.de', 'imstations.com', 'inboxalias.com',
  'inboxclean.com', 'inboxclean.org', 'incognitomail.com', 'incognitomail.net',
  'incognitomail.org', 'infocom.zp.ua', 'insorg-mail.info', 'instant-mail.de',
  'instantemailaddress.com', 'ipoo.org', 'irish2me.com', 'iwi.net', 'jetable.com',
  'jetable.fr.nf', 'jetable.net', 'jetable.org', 'jnxjn.com', 'jourrapide.com',
  'jsrsolutions.com', 'junk1.com', 'kasmail.com', 'kaspop.com', 'keepmymail.com',
  'killmail.com', 'killmail.net', 'kimsdisk.com', 'klassmaster.com', 'klassmaster.net',
  'klzlv.com', 'kook.ml', 'kulturbetrieb.info', 'kurzepost.de', 'lawlita.com',
  'lazyinbox.com', 'letthemeatspam.com', 'lhsdv.com', 'lifebyfood.com', 'link2mail.net',
  'litedrop.com', 'lol.ovpn.to', 'lookugly.com', 'lopl.co.cc', 'lortemail.dk',
  'lovemeleaveme.com', 'lr78.com', 'lroid.com', 'lukop.dk', 'm4ilweb.info',
  'maboard.com', 'mail-hierarchie.net', 'mail-temporaire.fr', 'mail.by', 'mail.zp.ua',
  'mail114.net', 'mail2rss.org', 'mail333.com', 'mail4trash.com', 'mailbidon.com',
  'mailblocks.com', 'mailcatch.com', 'mailde.de', 'mailde.info', 'maildrop.cc',
  'maildrop.cf', 'maildrop.ga', 'maildrop.gq', 'maildrop.ml', 'maildu.de',
  'maildx.com', 'mailed.ro', 'maileater.com', 'mailexpire.com', 'mailfa.tk',
  'mailforspam.com', 'mailfree.ga', 'mailfree.gq', 'mailfree.ml', 'mailfreeonline.com',
  'mailguard.me', 'mailimate.com', 'mailin8r.com', 'mailinater.com', 'mailinator.com',
  'mailinator.gq', 'mailinator.net', 'mailinator.org', 'mailinator.us', 'mailinator2.com',
  'mailinblack.com', 'mailincubator.com', 'mailismagic.com', 'mailjunk.cf',
  'mailjunk.ga', 'mailjunk.gq', 'mailjunk.ml', 'mailjunk.tk', 'mailmate.com',
  'mailme.gq', 'mailme.ir', 'mailme.lv', 'mailme24.com', 'mailmetrash.com',
  'mailmoat.com', 'mailnator.com', 'mailnesia.com', 'mailnull.com', 'mailorg.org',
  'mailpick.biz', 'mailproxsy.com', 'mailrock.biz', 'mailsac.com', 'mailseal.de',
  'mailshell.com', 'mailsiphon.com', 'mailslite.com', 'mailspam.xyz', 'mailtemp.info',
  'mailtothis.com', 'mailzilla.com', 'mailzilla.org', 'makemetheking.com',
  'manybrain.com', 'mbx.cc', 'mega.zik.dj', 'meinspamschutz.de', 'meltmail.com',
  'messagebeamer.de', 'mezimages.net', 'mierdamail.com', 'mintemail.com',
  'minutemail.com', 'miraigames.net', 'misterpinball.de', 'mjukgansen.nu',
  'moakt.com', 'mobi.web.id', 'mobileninja.co.uk', 'moburl.com', 'moncourrier.fr.nf',
  'monemail.fr.nf', 'monmail.fr.nf', 'monumentmail.com', 'ms9.mailslite.com',
  'msb.minsmail.com', 'msg.mailslite.com', 'mspeciosa.com', 'mswork.ru',
  'mt2009.com', 'mt2014.com', 'myalias.pw', 'mycleaninbox.net', 'myemailboxy.com',
  'mymail-in.net', 'mymailoasis.com', 'mynetstore.de', 'mypacks.net', 'mypartyclip.de',
  'myphantomemail.com', 'myspaceinc.com', 'myspaceinc.net', 'myspacepimpedup.com',
  'myspamless.com', 'mytempemail.com', 'mytrashmail.com', 'mytrashemail.com',
  'nada.email', 'naprb.com', 'neomailbox.com', 'nepwk.com', 'nervmich.net',
  'nervtmansen.de', 'netmails.com', 'netmails.net', 'netzidiot.de', 'neverbox.com',
  'nice-4u.com', 'nincsmail.hu', 'nmail.cf', 'nobulk.com', 'noclickemail.com',
  'nogmailspam.info', 'nomail.xl.cx', 'nomail2me.com', 'nomorespamemails.com',
  'nospam.ze.tc', 'nospam4.us', 'nospamfor.us', 'nospammail.net', 'nospamthanks.info',
  'notmailinator.com', 'nowmymail.com', 'nurfuerspam.de', 'nus.edu.sg', 'nwldx.com',
  'objectmail.com', 'obobbo.com', 'odnorazovoe.ru', 'one-time.email', 'oneoffemail.com',
  'onewaymail.com', 'onlatedotcom.info', 'online.ms', 'oopi.org', 'opayq.com',
  'ordinaryamerican.net', 'otherinbox.com', 'ourklips.com', 'outlawspam.com',
  'ovpn.to', 'owlpic.com', 'pancakemail.com', 'pjjkp.com', 'plexolan.de',
  'poczta.onet.pl', 'pokemail.net', 'politikerclub.de', 'pookmail.com', 'prtnx.com',
  'privacy.net', 'privatdemail.net', 'privy-mail.com', 'privymail.de', 'proxymail.eu',
  'prtnx.com', 'punkass.com', 'putthisinyourspamdatabase.com', 'pwrby.com',
  'qasti.com', 'qisdo.com', 'qisoa.com', 'quickinbox.com', 'quickmail.nl',
  'rcpt.at', 'reallymymail.com', 'realtyalerts.ca', 'recode.me', 'recursor.net',
  'recyclemail.dk', 'regbypass.com', 'regbypass.comsafe-mail.net', 'rejectmail.com',
  'remail.cf', 'remail.ga', 'rhyta.com', 'rklips.com', 'rmqkr.net', 'royal.net',
  'rppkn.com', 'rtrtr.com', 's0ny.net', 'safe-mail.net', 'safersignup.de',
  'safetymail.info', 'safetypost.de', 'sandelf.de', 'saynotospams.com', 'schafmail.de',
  'schrott-email.de', 'secretemail.de', 'secure-mail.biz', 'selfdestructingmail.com',
  'sendspamhere.com', 'senseless-entertainment.com', 'sharedmailbox.org', 'sharklasers.com',
  'shieldedmail.com', 'shieldemail.com', 'shiftmail.com', 'shitmail.me', 'shortmail.net',
  'shut.ws', 'sibmail.com', 'sinnlos-mail.de', 'siteposter.net', 'skeefmail.com',
  'slaskpost.se', 'slopsbox.com', 'slowslow.de', 'smashmail.de', 'smellfear.com',
  'snakemail.com', 'sneakemail.com', 'snkmail.com', 'sofimail.com', 'sofort-mail.de',
  'sogetthis.com', 'sohu.com', 'soisz.com', 'solvemail.info', 'soodonims.com',
  'spam.la', 'spam.su', 'spam4.me', 'spamavert.com', 'spambob.com', 'spambob.net',
  'spambob.org', 'spambog.com', 'spambog.de', 'spambog.net', 'spambog.ru',
  'spambox.info', 'spambox.irishspringrealty.com', 'spambox.us', 'spamcannon.com',
  'spamcannon.net', 'spamcero.com', 'spamcon.org', 'spamcorptastic.com', 'spamcowboy.com',
  'spamcowboy.net', 'spamcowboy.org', 'spamday.com', 'spameater.com', 'spameater.org',
  'spamex.com', 'spamfree.eu', 'spamfree24.com', 'spamfree24.de', 'spamfree24.eu',
  'spamfree24.info', 'spamfree24.net', 'spamfree24.org', 'spamgoes.in', 'spamgourmet.com',
  'spamgourmet.net', 'spamgourmet.org', 'spamherelots.com', 'spamhereplease.com',
  'spamhole.com', 'spamify.com', 'spaminator.de', 'spamkill.info', 'spaml.com',
  'spaml.de', 'spamlot.net', 'spammotel.com', 'spamobox.com', 'spamoff.de',
  'spamsalad.in', 'spamslicer.com', 'spamspot.com', 'spamstack.net', 'spamthis.co.uk',
  'spamthisplease.com', 'spamtrail.com', 'spamtroll.net', 'speed.1s.fr', 'spoofmail.de',
  'squizzy.de', 'ssoia.com', 'startkeys.com', 'stexsy.com', 'stinkefinger.net',
  'stop-my-spam.cf', 'stop-my-spam.com', 'stop-my-spam.ga', 'stop-my-spam.ml',
  'stop-my-spam.tk', 'streetwisemail.com', 'stuffmail.de', 'super-auswahl.de',
  'supergreatmail.com', 'supermailer.jp', 'superrito.com', 'superstachel.de',
  'suremail.info', 'svk.jp', 'sweetxxx.de', 'tagyourself.com', 'talkinator.com',
  'tapchicuoihoi.com', 'techemail.com', 'techgroup.me', 'teewars.org', 'teleosaurs.xyz',
  'temp-mail.org', 'temp-mail.ru', 'temp.emeraldwebmail.com', 'temp.headstrong.de',
  'tempail.com', 'tempalias.com', 'tempe-mail.com', 'tempemail.biz', 'tempemail.co.za',
  'tempemail.com', 'tempemail.net', 'tempinbox.co.uk', 'tempinbox.com', 'tempmail.co',
  'tempmail.de', 'tempmail.eu', 'tempmail.it', 'tempmail.net', 'tempmail.us',
  'tempmail2.com', 'tempmaildemo.com', 'tempmailer.com', 'tempmailer.de', 'tempmailaddress.com',
  'tempmails.net', 'tempomail.fr', 'temporarioemail.com.br', 'temporaryemail.net',
  'temporaryemail.us', 'temporaryforwarding.com', 'temporaryinbox.com', 'temporarymailaddress.com',
  'tempsky.com', 'tempthe.net', 'tempymail.com', 'tfwno.gf', 'thanksnospam.info',
  'thankyou2010.com', 'thc.st', 'thelimestones.com', 'thisisnotmyrealemail.com',
  'thismail.net', 'thismail.ru', 'throam.com', 'throwam.com', 'throwaway.email',
  'throwawayemailaddress.com', 'throwawaymail.com', 'tilien.com', 'tittbit.in',
  'tmail.ws', 'tmailinator.com', 'toiea.com', 'tokenmail.de', 'tonymanso.com',
  'toomail.biz', 'topranklist.de', 'tradermail.info', 'trash-amil.com', 'trash-mail.at',
  'trash-mail.com', 'trash-mail.de', 'trash-mail.ga', 'trash-mail.gq', 'trash-mail.ml',
  'trash-mail.tk', 'trash2009.com', 'trash2010.com', 'trash2011.com', 'trashbox.eu',
  'trashdevil.com', 'trashdevil.de', 'trashemail.de', 'trashmail.at', 'trashmail.com',
  'trashmail.de', 'trashmail.me', 'trashmail.net', 'trashmail.org', 'trashmail.ws',
  'trashmailer.com', 'trashymail.com', 'trashymail.net', 'trbvm.com', 'trbvn.com',
  'trickmail.net', 'trillianpro.com', 'tryalert.com', 'turual.com', 'twinmail.de',
  'twoweirdtricks.com', 'tyldd.com', 'ubismail.net', 'uggsrock.com', 'umail.net',
  'upliftnow.com', 'uplipht.com', 'uroid.com', 'us.af', 'valemail.net', 'venompen.com',
  'veryrealemail.com', 'viditag.com', 'viralplays.com', 'vkcode.ru', 'vmani.com',
  'vomoto.com', 'vpn.st', 'vsimcard.com', 'vubby.com', 'wasteland.rfc822.org',
  'webemail.me', 'webm4il.info', 'webuser.in', 'wee.my', 'weg-werf-email.de',
  'wegwerf-email-addressen.de', 'wegwerf-emails.de', 'wegwerfadresse.de', 'wegwerfemail.com',
  'wegwerfemail.de', 'wegwerfmail.de', 'wegwerfmail.info', 'wegwerfmail.net',
  'wegwerfmail.org', 'wetrainbayarea.com', 'wetrainbayarea.org', 'wh4f.org',
  'whatiaas.com', 'whatpaas.com', 'whopy.com', 'whyspam.me', 'wibblesmith.com',
  'willhackforfood.biz', 'willselfdestruct.com', 'winemaven.info', 'wolfsmail.tk',
  'writeme.com', 'wronghead.com', 'wuzup.net', 'wuzupmail.net', 'wwwnew.eu',
  'xagloo.com', 'xemaps.com', 'xents.com', 'xmaily.com', 'xoxy.net', 'yapped.net',
  'yep.it', 'yogamaven.com', 'yopmail.com', 'yopmail.fr', 'yopmail.gq', 'yopmail.net',
  'yopmail.pp.ua', 'yuurok.com', 'za.com', 'zehnminuten.de', 'zehnminutenmail.de',
  'zetmail.com', 'zippymail.info', 'zoaxe.com', 'zoemail.com', 'zoemail.net',
  'zoemail.org', 'zomg.info', 'zxcv.com', 'zxcvbnm.com', 'zzz.com'
];

const SUSPICIOUS_PATTERNS = [
  /^temp/i, /temp$/i, /^fake/i, /fake$/i, /^trash/i, /trash$/i,
  /^junk/i, /junk$/i, /^spam/i, /spam$/i, /^disposable/i,
  /^throwaway/i, /^burner/i, /^10min/i, /minute.*mail/i,
  /mail.*temp/i, /guerrilla/i, /mailinator/i
];

const TRUSTED_PROVIDERS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com',
  'msn.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.de',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'protonmail.com',
  'proton.me', 'zoho.com', 'fastmail.com', 'tutanota.com', 'gmx.com',
  'gmx.net', 'mail.com', 'yandex.com', 'yandex.ru'
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;

  if (DISPOSABLE_EMAIL_DOMAINS.includes(domain)) {
    return true;
  }

  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(domain)) {
      return true;
    }
  }

  return false;
}

export function isTrustedProvider(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain ? TRUSTED_PROVIDERS.has(domain) : false;
}

export async function validateEmailAsync(email: string): Promise<{ valid: boolean; reason: string }> {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) {
    return { valid: false, reason: 'Invalid email format' };
  }

  if (TRUSTED_PROVIDERS.has(domain)) {
    return { valid: true, reason: 'trusted_provider' };
  }

  if (isDisposableEmail(email)) {
    return { valid: false, reason: 'Temporary or disposable email addresses are not allowed. Please use a permanent email (Gmail, Outlook, etc.).' };
  }

  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const response = await fetch(`${supabaseUrl}/functions/v1/validate-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      return { valid: false, reason: 'Unable to verify this email domain. Please try again or use a well-known email provider (Gmail, Outlook, etc.).' };
    }

    const data = await response.json();

    if (!data.valid) {
      return {
        valid: false,
        reason: 'This email domain has been flagged as temporary or disposable. Please use a permanent email address (Gmail, Outlook, corporate email, etc.).'
      };
    }

    return { valid: true, reason: data.reason };
  } catch {
    // Fail closed: reject emails when validation service is unavailable
    return { valid: false, reason: 'Unable to verify this email domain. Please try again or use a well-known email provider (Gmail, Outlook, etc.).' };
  }
}
