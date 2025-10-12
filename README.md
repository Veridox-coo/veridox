# Veridox

![veridax logo](/public/veridoxlogo.png)


## Certificate Authenticity platform
 VeriDox is a blockchain-powered credential management and verification platform.

 ## Pitch Deck

https://www.canva.com/design/DAG1eYToWWs/8TiwTXLwYIwdnFatND53xg/view?utm_content=DAG1eYToWWs&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hae9c082653


 ## Demo Video 
 
 https://youtu.be/TSzsep1F7hU
 



## 🚀 Overview

**Veridox** is a conceptual blockchain-powered platform designed for secure, immutable credential management and verification. Its primary goal is to eliminate document fraud, streamline verification processes, and build trust between issuing institutions and receiving parties.



It allows institutions to issue verifiable digital certificates and transcripts securely, ensuring authenticity, immutability, and trust during transmission and verification.

It leverages BlockDAG blockchain architecture for high-speed, parallel, and immutable
data validation, ensuring every piece of information transmitted is:
● Authenticated 🪪
● Encrypted 🔒
● Verifiable 🧩
● Tamper-proof ✅
● NIST/ISO-aligned cryptographic standards for key management and transmission.


---

## 🧱 Architecture
- **Frontend**

  **React/Typescript**        --              web dashnoard for users (institutions, verifiers, patients/students)
- **Backend API**

  **NestJS (Node.js)**     --              REST/GraphQL service managing authentication, encryption, and data flow
- **Blockchain Layer**

  **BlockDAG framework**   --              Core ledger storing hashes, digital signitures, and transaction links.  
- **Storage Layer**

  **IPFS or secure DB      --              Stores encrypted file lik blobs, metadata, and access logs.  
  (PostgreSQL/MongoDB)**  
                           
- **Worker/Notification**

 **Node.js worker Queue   --              Handles background encryption, DAG updates, and email notifications.
    /Kafka service**
- **Key Management**

  **RSA/ECC Keypairs +     --               digital identity, encryption/decryption keys.
    JWT Handles** 

## 💡 Features
-  Institution Onboarding — verified institutions receive a decentralized ID and blockchain wallet.
-  Bulk Certificate Upload — one-click issuance of thousands of certificates securely.
-  Automatic Wallet Creation — each student receives their own verifiable wallet.
-  Instant Verification — upload, scan, or search a certificate ID to verify authenticity online.






