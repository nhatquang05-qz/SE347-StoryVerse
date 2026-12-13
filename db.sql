-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: storyverse_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `quantity` int DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_item` (`userId`,`comicId`),
  KEY `comicId` (`comicId`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (49,10000012,30,1,'2026-11-26 18:06:34','2026-11-26 18:06:34');
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chapters`
--

DROP TABLE IF EXISTS `chapters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chapters` (
  `id` int NOT NULL AUTO_INCREMENT,
  `comicId` int NOT NULL,
  `chapterNumber` decimal(6,2) NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contentUrls` json DEFAULT NULL,
  `price` int DEFAULT '0',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `viewCount` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_comic_chapter` (`comicId`,`chapterNumber`),
  CONSTRAINT `chapters_ibfk_1` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chapters`
--

LOCK TABLES `chapters` WRITE;
/*!40000 ALTER TABLE `chapters` DISABLE KEYS */;
INSERT INTO `chapters` VALUES (50,4,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761822425/storyverse_uploads/l5mubqyub6nmfr5dpqtt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822426/storyverse_uploads/e3xnacv3wfnzk0qr597y.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822427/storyverse_uploads/dcyylt7lzxpmvceh8luq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822429/storyverse_uploads/koxjaz78ocjdwegq5dqw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822430/storyverse_uploads/vvjijy400uaws5ptrf8q.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822431/storyverse_uploads/vuaofool7uswtvzmhjqi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822432/storyverse_uploads/hpqtbs9pwwcx85mxprwg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822434/storyverse_uploads/prpdvbvwjapefyx5qwcv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822437/storyverse_uploads/gt81kvteygtess4l7nan.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822438/storyverse_uploads/clwsf1y5s2apwrlul89o.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822439/storyverse_uploads/yaw8fbqbtoxf1hk6vpvy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822440/storyverse_uploads/vxfqj7k6agxp9eruplf5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822441/storyverse_uploads/d2uxlvkpyhxwjdtdz1u9.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822444/storyverse_uploads/u0qffqnfye6wixykgay7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822445/storyverse_uploads/sqmqdq9hscus17j4hl6i.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822447/storyverse_uploads/wy8kvtf3uvtszqggr1cb.jpg\"]',0,'2025-10-30 04:07:30','2026-12-01 14:27:52',37108),(51,4,2.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761822470/storyverse_uploads/mbp3xwbykwgfnagr8qqi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761822471/storyverse_uploads/vfmrk4ahgi6glr8ekedn.jpg\"]',5,'2025-10-30 04:07:57','2026-12-01 00:58:38',23586),(52,5,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761841062/storyverse_uploads/agfe6iy7wrmnii4pfbts.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841063/storyverse_uploads/wxpxl0zuxqx1bdrwhcx1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841065/storyverse_uploads/j7mjbl63euczt0onycxm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841066/storyverse_uploads/oo0tppqxkxnnx2fbqx16.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841068/storyverse_uploads/bjrzyldeilzxofzmrnbx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841069/storyverse_uploads/ztiyguhanijxbnp7nd9w.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841070/storyverse_uploads/wn9zccjh4c6aj0smbfxw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841071/storyverse_uploads/pp1q0bbas9zlyx4ne9xy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841072/storyverse_uploads/v2thswah7qj1zy5edgiz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841073/storyverse_uploads/djn1gukuxoxat608djsu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841074/storyverse_uploads/hykmkpltx4irv9atrvrb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761841076/storyverse_uploads/z9telgtbeagqwkch51cv.jpg\"]',10,'2025-10-30 09:17:59','2026-11-26 18:31:20',11573),(53,5,2.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761844105/storyverse_uploads/jy9vzijxoz4wqenjcsae.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844106/storyverse_uploads/yriyheoipnprwkrk3s8n.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844108/storyverse_uploads/gyqz8cqwzdt5scbfwipt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844109/storyverse_uploads/pqhk1f9nentm0ldskbi8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844111/storyverse_uploads/ifd0c6gxnhrimovopp02.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844113/storyverse_uploads/fw2jzkvbmderk3kkkbyg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844114/storyverse_uploads/g3iygc1sfirkmk7n2hem.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844115/storyverse_uploads/ck8ds2h0ryfbmfgnt9zi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844116/storyverse_uploads/kvlfm4r9k0wkdcigimad.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844117/storyverse_uploads/flds0zfyf6kfhrfobw5q.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844119/storyverse_uploads/xdzhsrgobhit4brjdmjr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844120/storyverse_uploads/jv9hv9czjy9zinshlwnq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844121/storyverse_uploads/rmfjxmc3hj1amkpqdymi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844123/storyverse_uploads/hfoxwa1cwdv6ssfnas3c.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844124/storyverse_uploads/iaxczhxfiocbibckzbge.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844126/storyverse_uploads/pn05okirdvjhvfcbzxjj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844128/storyverse_uploads/dgkqmejvmnaoxzpjlrlz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844129/storyverse_uploads/ophnojud1uwkkrvc7nkv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844130/storyverse_uploads/u1qdhqqqobbts5iwjom1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844131/storyverse_uploads/ilkewu5gcqx5heaiasqz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844134/storyverse_uploads/k5vuv7lkuj0wncgldoew.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844135/storyverse_uploads/hnhetew9s1sxopsiryyr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844136/storyverse_uploads/o6go9q5doil8lj6cas7k.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844137/storyverse_uploads/qb6j3kliyvq35awtsfyn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844139/storyverse_uploads/worgxgfsppbvkd6gpzjk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844140/storyverse_uploads/yz6pdisxdn9nywghvmmj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844141/storyverse_uploads/tkfvpkanicigmbpeyhj4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844143/storyverse_uploads/lwfryzrv4o35tilkjbtr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844144/storyverse_uploads/rcfrqa3ygvemwq1dtaee.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844146/storyverse_uploads/st1jubcpzxlvrlfwpa0l.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844147/storyverse_uploads/mk9kj3la2wotjcxtb0zu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844148/storyverse_uploads/pqpeeupqp4egzb8fer5r.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844159/storyverse_uploads/wkhvdkm9yodwje0lmdl2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844167/storyverse_uploads/y1bwrqac0rv5jearjbkf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844171/storyverse_uploads/reupeerzl7tl5a6u110u.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844174/storyverse_uploads/eqmc2ledxbqihdb1n5me.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844176/storyverse_uploads/yae8zltap5nkhycgtap5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844178/storyverse_uploads/fzvklr6us7pzimvly0rj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844180/storyverse_uploads/ww4xvwg2c5b3td9xfqb2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844181/storyverse_uploads/mih9zwhzuyurhjrxsfvm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844183/storyverse_uploads/goyqkazjgag3dj8xw6e1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844186/storyverse_uploads/i36cwh8clyrr71qhdgsf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844188/storyverse_uploads/qniof9rmfi756vhx8xho.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844190/storyverse_uploads/gpb6p02yoy6gve4twcca.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844191/storyverse_uploads/lkuu4mxxd9gzctboorob.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844193/storyverse_uploads/wskwfhuzgcslaotwc9yv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844195/storyverse_uploads/bpd5ivapmxnzcpjstfez.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844197/storyverse_uploads/ox2yely7wzqwjz5fmxyt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844198/storyverse_uploads/w5kwjmzfskkrrqxbdnb3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844199/storyverse_uploads/g0iiwfqmgfnuvlmadrrm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844200/storyverse_uploads/pe4djolaci8ysa2grzmu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844201/storyverse_uploads/hvl9qozybpx1ky3bve32.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844203/storyverse_uploads/k3robdzcd2sbu9ebq1zy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844204/storyverse_uploads/gj0soqq2ngmvkpj4suej.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844205/storyverse_uploads/wwu4oey7mdog4gg5igaf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844206/storyverse_uploads/qfjtbayp7refrzy1k9tl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844208/storyverse_uploads/pm9xiuohsuwaovas9iwr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844209/storyverse_uploads/nfonukvgmjsjspdfitvt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844210/storyverse_uploads/q1cjtqavjfm7h1mables.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844211/storyverse_uploads/jioc1xhgdatchdcdcyo7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844212/storyverse_uploads/yagutvwwv4ydzibf0g4u.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844215/storyverse_uploads/ostcmbnbnjglplm6lzgt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844216/storyverse_uploads/shshwfx9qnkhnxjrdyo6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844218/storyverse_uploads/bfw3v3yuedlbh1hyh6ts.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844219/storyverse_uploads/qtbzdmf9hpufzmxzf6qx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844220/storyverse_uploads/yyioamhdf3z8zihfqvy1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844221/storyverse_uploads/tqgqdw9uo4xtnj4715wf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844222/storyverse_uploads/jyi765ucck6i6g2affyp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761844223/storyverse_uploads/dlhynyeldypxqdokqvrw.jpg\"]',15,'2025-10-30 10:10:26','2025-12-05 12:25:00',9646),(54,6,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761869080/storyverse_uploads/y6efwe3t5djp55pzbddd.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869081/storyverse_uploads/nvhpha5qvqbp2ynoe0j0.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869082/storyverse_uploads/ieqxnhdabb0co0on7lr8.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869083/storyverse_uploads/zqinteq99cjbla6brqmt.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869091/storyverse_uploads/mokbsuvr7ys6kadlmzhe.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869092/storyverse_uploads/l5ccp7rw8ooargnc9kqj.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869093/storyverse_uploads/qqb9bqff0ursxoxotowa.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869094/storyverse_uploads/c0g5m0rpco0oxl9hcprj.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869095/storyverse_uploads/siiu6xfj61yxbfomrd6c.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869096/storyverse_uploads/hbjq8cjg389j9retuxos.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869097/storyverse_uploads/hir2bkiiq3rprebwqrpz.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869098/storyverse_uploads/jql1xnezkswc1nfcxkn6.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869099/storyverse_uploads/s31rloo0gcieed8hfl5f.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869100/storyverse_uploads/tdywlgjnsxbp3gqdvkhs.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869101/storyverse_uploads/hi0zszlpvhalbwfmno6h.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869102/storyverse_uploads/abds8pxgmg9tyupcpw5b.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869103/storyverse_uploads/ayznvxs5pfnvspz9mufd.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869104/storyverse_uploads/mvmzbnoyekzn2akvcwqh.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869105/storyverse_uploads/rzzswqbb6czv6kfawhap.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869106/storyverse_uploads/z986r4xtgeg2bqelhq65.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869107/storyverse_uploads/mcs5qya9yokrgemwsrtj.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869108/storyverse_uploads/nme2kromvk2y9ug8ig6d.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869109/storyverse_uploads/sbbgjndqmpzphbs0sdwl.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869111/storyverse_uploads/tyn9vdjt9gt4gzyj96gp.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869113/storyverse_uploads/ddyauwcsc2z2h7u5gdgx.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869114/storyverse_uploads/qs5p3pjiixu1nscnup78.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869116/storyverse_uploads/jutjkewpetmd4ghmqenz.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869117/storyverse_uploads/tglcnvskmqtadd0aigbc.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869118/storyverse_uploads/ewmfio4hpmefo62umvbl.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869119/storyverse_uploads/ackyhorxpgmmtmvn3oyi.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869120/storyverse_uploads/t2yeclojn1brmfnlvnt8.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869121/storyverse_uploads/fnbk7cqnh2i2djjk8mir.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869122/storyverse_uploads/eyusmou2oth7qhvpbnad.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869123/storyverse_uploads/m5rbjklolrznqiswcbjc.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869124/storyverse_uploads/ai8eg62rxzj5l32uvitu.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869125/storyverse_uploads/mhinqmurii1du0me02w5.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869126/storyverse_uploads/aflrvtyogophggbxklrg.webp\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761869128/storyverse_uploads/dthufgee8tzmrxxleplk.webp\"]',0,'2025-10-30 17:05:41','2025-12-05 05:18:49',5899),(55,7,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761873817/storyverse_uploads/rjalrmhxuqmkqbybitmr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873818/storyverse_uploads/nddupfyghn63i3d8zxzv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873819/storyverse_uploads/nzip4pbplnzeomij4veb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873820/storyverse_uploads/pb1xukdmthywqy0qxkqb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873821/storyverse_uploads/ki6p4dmdunl2dbhmpeaw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873822/storyverse_uploads/bpnuftmye3jymjcmcmr6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873823/storyverse_uploads/q1mwnere9wjjql2dhh8h.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873824/storyverse_uploads/ge4r3arfp7rz4pkxswta.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873825/storyverse_uploads/qh2iwpbdhpdb9bwjv6wh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873826/storyverse_uploads/dewqj9py8ofhpcmhiljt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873827/storyverse_uploads/vqavh9oypm8nbgg9mcnt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873828/storyverse_uploads/kv1kc17eswfz3yah6ny5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873829/storyverse_uploads/jgnnhwvcc46uo1yaxd53.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873830/storyverse_uploads/yjdzsrdekarc6s0josfm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873831/storyverse_uploads/vl5xgtblfjxfjtficqwr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873832/storyverse_uploads/wc4avz1klg4hvfvtfthe.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873833/storyverse_uploads/ddyervc0v3mbgrcc1hfq.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873834/storyverse_uploads/i5v5diqxwcne4glmlxju.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873835/storyverse_uploads/tz5p1whmo734rxv9dr04.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873836/storyverse_uploads/ly0j2c3lvxqqatn8ihyx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873837/storyverse_uploads/ykscdbrp2ec32xzyrs5p.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873838/storyverse_uploads/xpmtrzysvjaletmrmgwt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873839/storyverse_uploads/x3d2hdnrns45f3jgfola.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873840/storyverse_uploads/weuxec2unxu02ozx38xb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873841/storyverse_uploads/l9vn8tfezjiye0asol5z.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873842/storyverse_uploads/edtsvb98rsivfbqsml4o.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873843/storyverse_uploads/hqh9erd0jqenbiaxnhmk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873844/storyverse_uploads/ms22fonwtcnzzfret5uj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873845/storyverse_uploads/zfqoqiaxr7qdxaulnh9r.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873846/storyverse_uploads/yu36rzbglrse8flx9t0n.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873847/storyverse_uploads/ahokzki9zaifcg6o0hke.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873848/storyverse_uploads/mq1wr8xm2yh79tkcdel6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873849/storyverse_uploads/jchabmabc8prffosnp3f.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873850/storyverse_uploads/i9eslxr7rq1cehks2kvz.jpg\"]',0,'2025-10-30 18:24:22','2025-12-06 14:12:19',5701),(56,7,2.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761873899/storyverse_uploads/txhejkx62ka1muubqshj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873900/storyverse_uploads/vye6gxc3gusgfdhtpufz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873900/storyverse_uploads/x4e9ejvqhueex4k3bi3z.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873901/storyverse_uploads/xflgmbeulv2vpgcszzob.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873902/storyverse_uploads/pcwaayooaemmm8nnt9cb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873904/storyverse_uploads/ikoe0vbwsdd9krovfgnh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873905/storyverse_uploads/ngvqbdbtqqpklqtbkh5f.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873906/storyverse_uploads/meo5r3lnleoxqo0he2fy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873907/storyverse_uploads/zg5mrhq5h9bzbbvitog5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873908/storyverse_uploads/sd6npfph4gehiphh3iec.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873909/storyverse_uploads/drt1fouzxthqqmjtgakx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873910/storyverse_uploads/akphowfuj5epnvika18u.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873911/storyverse_uploads/jrs3kikcbmmxkbr3n5qz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873912/storyverse_uploads/zjhxywreusfp4ms4b53m.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873914/storyverse_uploads/gpwtdkiux2egcac8obqa.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873915/storyverse_uploads/aksc1oibsulvzs0avtla.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873916/storyverse_uploads/rylou3mszjltbiinap7b.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873917/storyverse_uploads/uwnbxiuhtmh5bimlwtqm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873918/storyverse_uploads/mxjvxrl3dylltzn3bvsq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873919/storyverse_uploads/vblm3fp32stielasqda4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873920/storyverse_uploads/vjgivgodwre5yga6ajkl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873921/storyverse_uploads/fhcyxuejyshexfjohs1j.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873921/storyverse_uploads/gacqgypaizeug6qhuahx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873922/storyverse_uploads/shqvebx02lolwhngsppk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873923/storyverse_uploads/pg4pbrpsotjfnvt9occe.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873924/storyverse_uploads/vl6psualle7o0enpzlha.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873925/storyverse_uploads/nlr7lfbezdiogangbdhy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873927/storyverse_uploads/jkgmaz2eambsizam0zgc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873928/storyverse_uploads/bwadmppap96c15lf5pam.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873928/storyverse_uploads/nem0jeouq821evwmbut1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873929/storyverse_uploads/fz7wvjgqatfnknx9lchg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873930/storyverse_uploads/zexs3k3jlzdzxiow8vbq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873931/storyverse_uploads/drs4mhtgypvvrsr8twyl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873932/storyverse_uploads/aropen8krt3updxtvm36.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873933/storyverse_uploads/ur1uupcrc1kryrswqarl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873934/storyverse_uploads/i8emxdlhqubtanlo8iuj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873935/storyverse_uploads/dbf0jb9fbyxtnes2zhc2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873936/storyverse_uploads/hxa1tqbcb6ldnlyjfzgf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873937/storyverse_uploads/wrbpsonvtjbcokm8pxyl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873938/storyverse_uploads/n3m6sj7csnwwpu0bzsxw.jpg\"]',5,'2025-10-30 18:25:41','2025-11-18 23:47:03',4575),(57,7,3.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761873966/storyverse_uploads/byckm8ualyqwvthbhdho.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873968/storyverse_uploads/ohe80wlaspaxmzlj3pu2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873969/storyverse_uploads/cu9m3cdtrnt8x8uvaugq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873970/storyverse_uploads/bvxlxrldpa6lv63igxp7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873974/storyverse_uploads/vuj1jbk5amfkjtcy2fxt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873975/storyverse_uploads/mmtnwcg80kzzk93cveov.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873976/storyverse_uploads/aznhi11ekapausuqupep.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873977/storyverse_uploads/z5nvfd4zlqb9mrs3xsf8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873978/storyverse_uploads/gsrtc7nlesciv0d94nrb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873979/storyverse_uploads/zukwsvspnfxy0nvbo12x.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873980/storyverse_uploads/o1gnvqtlzgi0ljiuxb7t.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873981/storyverse_uploads/krjbyxo3z4jxuqzrzfjm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873982/storyverse_uploads/nfxilitvtvyhnaaw8zce.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873983/storyverse_uploads/oyuswnxafkxqf4qtmqyg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873984/storyverse_uploads/qfqr6jzba8juvi92uaey.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873985/storyverse_uploads/x7sbbzh4wfljizsjajid.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873986/storyverse_uploads/azlsupnlsvlrftdpjj5b.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873987/storyverse_uploads/chawl9vl1v7a9k5bldm6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873988/storyverse_uploads/z4yeephbyypy5djyuwc1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873988/storyverse_uploads/iibfax94tal5azoakgdd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873989/storyverse_uploads/njitwntm3antz0bol5s0.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873990/storyverse_uploads/wblq265ncvtfvti9crfo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873991/storyverse_uploads/k6nsmo8nadze2apfp0o9.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873992/storyverse_uploads/bb5s4pzo8jqfq1n2nt4t.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873994/storyverse_uploads/piyvcol5jk1kh9pohhrt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873995/storyverse_uploads/kq9spktcndw5dfflj81u.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873996/storyverse_uploads/g4qht5vsnxsrjie4ydfe.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873997/storyverse_uploads/owjuzdf0hio5vwlsnl6j.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873998/storyverse_uploads/prnm2c71epzm4oprplxo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761873999/storyverse_uploads/tfwegriofrwssaohsx1g.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761874000/storyverse_uploads/u5znxfi2yrjqamdfmane.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761874000/storyverse_uploads/lpwi6bpeeyhkgckuztzy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761874001/storyverse_uploads/hxmrkf9txtbmvmiu4arg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761874002/storyverse_uploads/ua0lbvg4n6lvm94hqutq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761874004/storyverse_uploads/bbhnjvlf2cb3ehklvecd.jpg\"]',5,'2025-10-30 18:26:45','2025-11-18 23:47:05',1030),(58,8,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761875055/storyverse_uploads/jnhxybhwtbmldaww7svo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875056/storyverse_uploads/xvqikztvxgcsteokesem.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875057/storyverse_uploads/ssx5jadm6vux8godajxg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875058/storyverse_uploads/jg3u5bkfzgbpzd3ctxhd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875059/storyverse_uploads/gtkki46s7lyhq9cpkwoy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875060/storyverse_uploads/i2dufplyooqqm4ehw4fu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875061/storyverse_uploads/yuz3ivbk2bl7tf3apln9.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875062/storyverse_uploads/r2kj1solcga2mglzv1tr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875063/storyverse_uploads/bgnets6uvurhpyfvl9xn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875064/storyverse_uploads/lhd7ex5ud0oxnebt9cab.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875066/storyverse_uploads/y0vp72i5bk0nv1ob8b0p.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875067/storyverse_uploads/ylz7ygnvbhpqkhfho0oh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875068/storyverse_uploads/i9ybmqcrbvo6mr7ih2mx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875069/storyverse_uploads/mdhghqjcs48ymtsafove.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875073/storyverse_uploads/prdgjpi1v5zf1nbmu7l7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875074/storyverse_uploads/qjib3xjpcgfsrn5uekvy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875075/storyverse_uploads/m5qubdwhqjniyl8edtcc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875076/storyverse_uploads/fps1x1ifvr7p7daa0uj3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875077/storyverse_uploads/pq475cyvpfhosezefrwc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875078/storyverse_uploads/qo9z3ssiknvffvt4nqkf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875079/storyverse_uploads/zziusrhywroruqbfptvr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875080/storyverse_uploads/sc7jnaenxfpuq71rhedt.jpg\"]',0,'2025-10-30 18:44:41','2026-11-26 18:05:21',2024),(59,8,2.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761875203/storyverse_uploads/gsxumlgnaxbcsilgfd71.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875204/storyverse_uploads/fj0lcuq8hltau7mnoqp5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875206/storyverse_uploads/aunnytyhw0mf9hxaizp9.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875207/storyverse_uploads/lxf4jlvcgxcjo03lkux8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875208/storyverse_uploads/g1wei8ji064i6yxqtass.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875209/storyverse_uploads/sohsqfxjyrgefvrcjsp1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875210/storyverse_uploads/j8dbi46d93gsscoj4m1b.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875211/storyverse_uploads/xemllxplck2zvbueasur.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875212/storyverse_uploads/jclwbycqzinjiwgbbfc4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875213/storyverse_uploads/husfzgwdjqfsnox4xgyd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875215/storyverse_uploads/fkozccykrkgehw3vad5q.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761875216/storyverse_uploads/tncaqgulcni2ursj7iqm.jpg\"]',5,'2025-10-30 18:46:56','2026-11-26 18:05:44',1706),(60,17,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761891968/storyverse_uploads/anzrya61kmfxvhxh9njb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891969/storyverse_uploads/o66kizag4mx5opo0odqm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891970/storyverse_uploads/f1hnwayn5sitkwtuxwlw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891971/storyverse_uploads/bmstat0rwjrnl13pp3zw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891972/storyverse_uploads/a9yuja8g4fohetja0gqp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891973/storyverse_uploads/wzxzwbbkeitr9e4vcdso.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891974/storyverse_uploads/ucmfkbfwhnwsrhpq2ujd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891975/storyverse_uploads/k4z9i5rqzliverbdzpor.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891976/storyverse_uploads/f3esjqox9rksita7uwab.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891977/storyverse_uploads/rsvsy7xjy4rcoysoxv6m.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891978/storyverse_uploads/dtnbhjmihgecunxjhrii.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891979/storyverse_uploads/kq6atbu6o2bssfqqbv06.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891980/storyverse_uploads/piafhr2cgaupbedd335n.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891981/storyverse_uploads/lq4xfvjqrx8lckvptxa0.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891982/storyverse_uploads/c3azrkyxjbf0htyul8xv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891983/storyverse_uploads/h94735s5x9z5ewuishxx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891984/storyverse_uploads/kikbqd696onkeqz5fbus.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891985/storyverse_uploads/kyy9qzjxjvclgwle5hqc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891986/storyverse_uploads/ltxdzfyzh41zhhcoqisj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891987/storyverse_uploads/daqzoswqvcfqfn1s8xhi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891988/storyverse_uploads/dinjcbapdnahteel9ryc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891990/storyverse_uploads/unpcovboqdubgc1va6az.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891991/storyverse_uploads/asqyap0jsrnpdz62kehz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891992/storyverse_uploads/zgmrfb36hcxruiqjcgay.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891993/storyverse_uploads/d00af1hq8vfzfnpyovge.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891994/storyverse_uploads/rxzqdtggbzlwa5llgm9h.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891995/storyverse_uploads/fnvve5fzptot41awylvr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891996/storyverse_uploads/xr759n85nucaxxj2rl78.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891997/storyverse_uploads/x7p1rpud7lcvve2n70im.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891998/storyverse_uploads/bphowt7zhlbtczud2ekc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761891999/storyverse_uploads/rocw7ftrzpemdsxr54xq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892000/storyverse_uploads/yawfy6sfjexnivwgn9wh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892001/storyverse_uploads/frkvzk4bqfgzvf1digde.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892002/storyverse_uploads/liafuoonazc3lwebdw8g.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892003/storyverse_uploads/glawbu4cm54ifm4jw9yp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892004/storyverse_uploads/zzoxbcnjyc535bn0fvwy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892005/storyverse_uploads/ifp9joij30y8a7qrv13v.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761892006/storyverse_uploads/zujwjciegifix21cvcqd.jpg\"]',10,'2025-10-30 23:26:48','2025-12-01 05:03:44',56994),(61,18,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761895115/storyverse_uploads/aaj8gi5ke4olnckdluon.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895116/storyverse_uploads/qkxwa7a4w5k4x5xfq4ye.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895117/storyverse_uploads/xokod4j9qhiuenfwwjfv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895118/storyverse_uploads/daakzsyg6zczwhtfzwiu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895119/storyverse_uploads/otjejdphay6glumfdmch.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895121/storyverse_uploads/p22lrhojhy7g8qfqyzez.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895122/storyverse_uploads/mrorrmcf1ujybvwlqqlr.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895123/storyverse_uploads/ustzllkuucwf0jpohyl5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895125/storyverse_uploads/ep5rvgdibaujc3xqjzsp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895126/storyverse_uploads/a1pxntcq4heh81u41q3j.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895127/storyverse_uploads/vj6ddywljtv65dfpjncz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895129/storyverse_uploads/ry52qfiffuhu78hdeiqm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895130/storyverse_uploads/egykawlsbjbs08ngpkrg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895131/storyverse_uploads/azhifc78cu18u9vrlayp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895133/storyverse_uploads/z92esqag7ikacrvohg8r.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895134/storyverse_uploads/tdrjvl5vwtzng6gfecss.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895136/storyverse_uploads/os7qwebjlggaj4irwb37.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895137/storyverse_uploads/w5pkwkuopiajbmuirdh8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895139/storyverse_uploads/evfouke0g0gqzfzoeutb.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895140/storyverse_uploads/lr6ujie1nljqwfyansbd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895141/storyverse_uploads/sdexmgwrqp4na2ma7vfp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895142/storyverse_uploads/zsaatsde0ea2z3xqbuau.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895145/storyverse_uploads/ddmfm8kkgsfmelrnrmvt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895146/storyverse_uploads/y1l9mwm6et1hee3ki8xn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895148/storyverse_uploads/yz859p866tyxaxp59i0u.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895149/storyverse_uploads/hhnqgnnygd4hxxxzkvyf.jpg\"]',10,'2025-10-31 00:19:11','2026-11-26 18:30:38',78572),(62,19,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761895468/storyverse_uploads/j2dlznavtn4z46b1fcah.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895471/storyverse_uploads/p2nnla8vfup5ghcnqc9x.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895473/storyverse_uploads/o7f1tv3qhfpeskfngxpd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895475/storyverse_uploads/hb6ienxghs67jh5l79ei.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895477/storyverse_uploads/ewsuno10nyyovp0z9fww.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895478/storyverse_uploads/x3pgjqisfsw9yzlkkpeu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895480/storyverse_uploads/lk7vttlzaeqqqbhtkksi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895482/storyverse_uploads/cuiuon3vuhwlgxqgrue4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895484/storyverse_uploads/fabdvazwsrvac2giz63v.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895486/storyverse_uploads/w5melgefgpkjvscv7m0i.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895488/storyverse_uploads/svokjyfweoekfc5s3s8h.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895490/storyverse_uploads/ur5or1z3ooox1ev0uddc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895492/storyverse_uploads/au8z6mofbxesu3s2rnen.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895494/storyverse_uploads/jjrezcllac2spyxlgplm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895496/storyverse_uploads/rtdoiwyidiafxbqjmnrx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895497/storyverse_uploads/q9tpjqt43sjuoaoerbvt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895500/storyverse_uploads/n44ypucvmunot7gdwbfy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895501/storyverse_uploads/w7qxswf3bdyamttoxtxl.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895502/storyverse_uploads/uawtytgcidnwsrh9abt3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895504/storyverse_uploads/axgyuccqtvivj6yioblx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895505/storyverse_uploads/zghfvupre4rj7yej0piq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895506/storyverse_uploads/swxcxf4mcowdejiwqyjz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895507/storyverse_uploads/a2fuqurxjgnkhmnifwnt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895508/storyverse_uploads/ixry77xr3zxkf3mpmwwy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895510/storyverse_uploads/mspmi7wzyosudcjepkhu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895511/storyverse_uploads/yo2f4ynklmfeifawemey.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895512/storyverse_uploads/ofeldkmpzz8y98fffm62.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895513/storyverse_uploads/h1pe63x5hxwekoq3urro.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895514/storyverse_uploads/efol05glozl4z5naqrld.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895516/storyverse_uploads/r3xzuxgys6zcjpojuamw.jpg\"]',25,'2025-10-31 00:25:18','2025-12-05 05:03:23',5703),(63,20,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761895740/storyverse_uploads/sjvgh5lhzokj1ot3l7kc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895742/storyverse_uploads/z6os11wzoxvrvb5hiro7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895743/storyverse_uploads/wqvdtf3vspxbknmrlytg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895744/storyverse_uploads/oprvvv1oakpgs1cfwskf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895746/storyverse_uploads/eqnpwlhkje53zlb4q9gg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895747/storyverse_uploads/jwpc8egkd4kwebaqofk4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895748/storyverse_uploads/shk5occe2p8vvhq1qr92.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895750/storyverse_uploads/lpur4av4yir3swfgoazy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895751/storyverse_uploads/z4yets1ib8ndwvtnsdta.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895752/storyverse_uploads/slux3bhcjk2bpgspknsu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895753/storyverse_uploads/hdy2alnd3tuanxedpo79.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895755/storyverse_uploads/fkx1xbzaljvnzzwalslf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895756/storyverse_uploads/asuzkh70kilzyxiubmjc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895757/storyverse_uploads/d4dg51id4e6sfmn1v7z3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895758/storyverse_uploads/vzby15zg969emvsmorez.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895759/storyverse_uploads/y04bgko8bcy9gu2d9teh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895761/storyverse_uploads/ww9fumoxhepfex7ohmid.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895762/storyverse_uploads/vgjhuu7zmwjcza5ky0il.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895763/storyverse_uploads/pbqxdch5tfa55xdn8qfq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895764/storyverse_uploads/qa5ilkzaedfz7nziiydc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895765/storyverse_uploads/s7ggqukteimyh2qnsznj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895766/storyverse_uploads/dv6t1lgyspkbncs7amtq.jpg\"]',15,'2025-10-31 00:29:27','2025-11-15 11:55:42',5484),(64,20,2.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761895859/storyverse_uploads/rn7pjkgmsv0zku23u98n.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895862/storyverse_uploads/xcha2gltwdh7vj423dhg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895864/storyverse_uploads/vplbvnt6qu7pcqzuuuzf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895867/storyverse_uploads/bwkila6ub9ejcsznbizq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895871/storyverse_uploads/knoxbwoomhjdheneqv85.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895873/storyverse_uploads/xmhhqnvyeg11yscb0tk8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895875/storyverse_uploads/zzihoqimaxigzoqpky3q.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895876/storyverse_uploads/zh2qivl8stluvxnaqr3t.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895878/storyverse_uploads/osy1zd5xgy3sxdblpe6o.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895879/storyverse_uploads/nwxrihtdwk9q6g4mkvjn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895880/storyverse_uploads/fmdofsxfciehtsamh94v.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895881/storyverse_uploads/xse84qfikq2xqi0acjyy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895882/storyverse_uploads/raovk1idafv8s0bsgvma.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895884/storyverse_uploads/dnl48bfwqeiwtr7e6msm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895885/storyverse_uploads/t8lkgslc0sh2f5z08t9a.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895886/storyverse_uploads/ngu6sjzwvdch8blo38cd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895887/storyverse_uploads/voydi5q28neggnhxw1vi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895889/storyverse_uploads/p4cqwfeshf5ddzimemli.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895890/storyverse_uploads/ajrsm5j33zazijz6ovzs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761895891/storyverse_uploads/wijlj4buhixcl8rsrzxb.jpg\"]',15,'2025-10-31 00:31:32','2025-11-14 13:35:52',4139),(65,21,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1761932328/storyverse_uploads/cimp5gezfqlqy3sewfzg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932329/storyverse_uploads/b3tyxbubituqmi9r3r7c.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932330/storyverse_uploads/vmuu4hbz3nt5uyviwrjz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932331/storyverse_uploads/pqcnzldtnriv0mfnnb4d.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932332/storyverse_uploads/qxmntxv2hto4geckr21z.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932334/storyverse_uploads/edibz1is9l8vd5e0nvzy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932335/storyverse_uploads/bx992ysm4omaiyss9gw1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932336/storyverse_uploads/dnlaacfat0hyfjfdvszg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932337/storyverse_uploads/ahxsm6dymdqeuudsqibh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932338/storyverse_uploads/rychpzb0ujnktwor4c7r.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932340/storyverse_uploads/qqupfzmprikgcoes21nt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932341/storyverse_uploads/iz9s3yusdlr1amzho98w.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932342/storyverse_uploads/n8d5bnb3ms1pqbxhuu6e.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932343/storyverse_uploads/xk70len6xljfvitmnff3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932344/storyverse_uploads/yohpwmgg2vxgwx1nj2p7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932345/storyverse_uploads/a1naz2mm5g6i4cnio6wx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932346/storyverse_uploads/d6zthpaxisbkxutnfelh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932347/storyverse_uploads/qnowgkklhj2dywavcgru.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932349/storyverse_uploads/gz5jhdgryeouhabjsiew.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932349/storyverse_uploads/weyxasacclfzzi9umgtk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932350/storyverse_uploads/ctsoivlstlgdfccltzvw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932351/storyverse_uploads/wnebz5pe7qoaqpnl2xtm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932352/storyverse_uploads/domd1ls1bvf8m3ealdob.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932353/storyverse_uploads/dfse32iq4sc7uvi5rkmw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932354/storyverse_uploads/ntod2onk7cbvsiz0dwvs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932356/storyverse_uploads/e6nk9dhv8aayfrneppyh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932357/storyverse_uploads/wkua4v2rxs7og6uqd6ms.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932358/storyverse_uploads/vxftlan51uhp1v3q1nve.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932359/storyverse_uploads/mgoffan3kobq1zoyznij.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932360/storyverse_uploads/fiepnmqi3w8qlub0i5xo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932362/storyverse_uploads/hsawetu7psmnyzvowlcj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932363/storyverse_uploads/vhbigfbca4nwdpd20oba.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932364/storyverse_uploads/tmjixu3ginf2jsfcwoeg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932365/storyverse_uploads/sps9d7nbm8vkzj5jitlu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932366/storyverse_uploads/bsn9yexxypagahed7uod.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932367/storyverse_uploads/bwcl6y43mykw0fbqlvys.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932369/storyverse_uploads/t25rwwuzcohlosgp7qhy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932369/storyverse_uploads/wopbsy5vvck9brhf1xzp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932371/storyverse_uploads/lmc2ymfglbezwdfodp9x.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932372/storyverse_uploads/afmrgiwcpcperjd2hor6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932373/storyverse_uploads/eg7nbnbet5us3lsezyrk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932374/storyverse_uploads/n1w4nqtbknjm0ziwbqxs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932375/storyverse_uploads/b8wpo39b2ounsyuybrtt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932377/storyverse_uploads/kmi7bjgqwuj6agr6zfjx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932378/storyverse_uploads/nij6xattte9b6g6h6qte.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932379/storyverse_uploads/bhcqjuwevxa6tm1wfgxh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932380/storyverse_uploads/ldkwystsccbz50ljbau4.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932381/storyverse_uploads/eoautxccj9ix4owivuis.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932383/storyverse_uploads/aznpacitmtdqt3qdnbdt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932385/storyverse_uploads/qiafcbdudmlycqldsijs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932386/storyverse_uploads/bzajzlq9oocbth2j94mm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932387/storyverse_uploads/jhhtpws4dsbjoiqoef1c.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932388/storyverse_uploads/qoqfn39ezcxt1et3m4g2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932390/storyverse_uploads/xepzqsi4cqgcvahsp6yj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932391/storyverse_uploads/wsshmho6c7l3xftkyylo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932392/storyverse_uploads/cqmwlumeaizai9i7elrt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932393/storyverse_uploads/ru6rjqpoalygiwdndnqh.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932394/storyverse_uploads/zaalnwspptsfilatuzea.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932395/storyverse_uploads/ptpdrbxh9iomidrd8frx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932396/storyverse_uploads/zb5m71wzjqsyon1s5bs2.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932397/storyverse_uploads/mk0g1iopqw37ajuelulv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932398/storyverse_uploads/v2vi0bizrgljeibnfwim.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932399/storyverse_uploads/jpmrsk4l4pgcoiteyxkc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932400/storyverse_uploads/p0bzhzgc70kqime0h1b1.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932401/storyverse_uploads/izpel6xe6sbi4speamn7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1761932402/storyverse_uploads/buzhzs3zpsiwvasi3sfc.jpg\"]',0,'2025-10-31 10:40:34','2026-12-01 14:27:48',15993),(66,22,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1762270235/storyverse_uploads/azfqio7crbyytjfborxb.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270236/storyverse_uploads/tx0q811wckbgavwis7sc.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270238/storyverse_uploads/alec0ojudvfqoigjlwri.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270239/storyverse_uploads/u4hxwmhkcpb2l0xxylyf.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270240/storyverse_uploads/pjpbkdxjritwusjsm3vt.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270242/storyverse_uploads/y93uvophvaz8co6u7rke.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270243/storyverse_uploads/rw56d4csmy9hakdfizti.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270244/storyverse_uploads/xntg2un4hkjkvuggpotu.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270245/storyverse_uploads/w7hzldjmlloz8tzgx4do.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270246/storyverse_uploads/mtjh6dfbkcxqq24cvql9.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270247/storyverse_uploads/jownkjup0u1pt7iilzpb.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270249/storyverse_uploads/qmrzjid8rsw53awqvv4k.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270250/storyverse_uploads/ndoby8srnfmqmmrdpwxh.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270251/storyverse_uploads/dwnbdspdnk53abi4luhl.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270252/storyverse_uploads/hdpmlk0tzelfod7x24tv.png\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762270254/storyverse_uploads/yvbnl1vq7i5lvij28qlu.jpg\"]',0,'2025-11-04 08:30:55','2025-12-02 15:40:21',8),(67,23,0.90,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1762271886/storyverse_uploads/eefsdbihdjiew3kuveeq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271887/storyverse_uploads/hp1kipa5pqfsr7tnn96z.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271888/storyverse_uploads/tabdrar7atsbzwbfmksn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271890/storyverse_uploads/rbxitaok1wyjgwfpwx1d.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271891/storyverse_uploads/xm59rjdnntlxnz1i1n7r.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271892/storyverse_uploads/fd2eh2jguh0qgywwwpz6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271894/storyverse_uploads/ecq9pqw6kjuia5bbe70i.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271895/storyverse_uploads/bytpcfvgihicwvsep8kx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271896/storyverse_uploads/o2dqktqss0reluw66lz8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271897/storyverse_uploads/g6zs39fawtfqmzr9gysz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271898/storyverse_uploads/wd8abdjwfudhh5yajmes.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271899/storyverse_uploads/zyz5vyyyz1eelpe7xgst.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271901/storyverse_uploads/wyxjl34cdubjliai9kec.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271902/storyverse_uploads/seojicrk0y7lgg4temz5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762271903/storyverse_uploads/jpxuawnhx0o9wlcecfqf.jpg\"]',0,'2025-11-04 08:58:24','2025-11-04 08:58:24',0),(68,24,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1762272239/storyverse_uploads/oaj8efaj1y0r2apoxcxi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272241/storyverse_uploads/wqgy27p0v9cwekd9sdz7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272242/storyverse_uploads/wzzbtsfiyzqsy5wvng9w.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272243/storyverse_uploads/lyhea7bcfddajidsgxcs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272244/storyverse_uploads/v2t9wtifb5vzka0qlprk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272245/storyverse_uploads/elmoiogvmdk1itucwfql.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272247/storyverse_uploads/hdb8lcqscinyf20jx5qx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272248/storyverse_uploads/mioglxrlk4tbfgzgirh5.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272261/storyverse_uploads/qgmee7jtmxukzallcr1d.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272272/storyverse_uploads/vysiwt2vbw2ikidl5xdf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272273/storyverse_uploads/hgxuszitoirdqarujmjc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272274/storyverse_uploads/lu2or0ila27w42udewx9.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272276/storyverse_uploads/ad3isadvh1uo7jzwamyt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272277/storyverse_uploads/tcijs4opi7gzrot08ume.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272278/storyverse_uploads/tikyndmnj3ucio0olkde.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272279/storyverse_uploads/tca4plyqs4605iin9fkn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272280/storyverse_uploads/d9ga8pu3txwp1u5dlsjd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272281/storyverse_uploads/aruliffw9jbbgqvznum8.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272282/storyverse_uploads/iamha9drxh9hb7xshoma.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272284/storyverse_uploads/ckmk2qsxlqszjc7ketgm.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272285/storyverse_uploads/akm2lwonoxjkonhnksd0.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272286/storyverse_uploads/xioscsbpowvjh9m8ufvn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272287/storyverse_uploads/ekx9czhxsqz3eiycgr36.jpg\"]',0,'2025-11-04 09:04:51','2025-12-02 12:25:56',5),(69,25,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1762272746/storyverse_uploads/rptgfedosifyebpf0xzi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272747/storyverse_uploads/pgp5037p1refcbjnjakz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272748/storyverse_uploads/pqswr88x33wwhuxjn4ds.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272749/storyverse_uploads/ivwozaqolhnwsabuz7kw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272750/storyverse_uploads/qfuf1xeuwmzrwhljgwva.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272751/storyverse_uploads/ozzg3qxr2a7wtgexwqkg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272752/storyverse_uploads/zcut8mfhxrgcqvvbiaqq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272753/storyverse_uploads/kbvkkwigyhsz6nawa9cf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272754/storyverse_uploads/h7mdes9wa6onvu4qlhlv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272755/storyverse_uploads/drvvk1iwkhm1d8bd0l32.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272756/storyverse_uploads/zbkaxul4e238e5cfsihg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272757/storyverse_uploads/dartpn5zyhfwrz2n9t1n.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272758/storyverse_uploads/to8m5zepkvqkfo8fippu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272759/storyverse_uploads/moyop9xrm1jloo3ok5xa.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272760/storyverse_uploads/wsxputp5avzztme4r4fi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272761/storyverse_uploads/ctqtztjz6sjke1rziier.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272762/storyverse_uploads/gkk3jwiipiatiev6qq88.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272763/storyverse_uploads/h16rghkrsrb4tsezksf3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272764/storyverse_uploads/t7xt6vr6qdsn1zaetafk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272765/storyverse_uploads/p0pch41wpzqaqqklhmiw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272767/storyverse_uploads/rs1v54tlq6qh4quog19c.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272768/storyverse_uploads/scmcf6h2amdm2nhwcz8h.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272769/storyverse_uploads/sa6dpdr2w1tytdtdl7qn.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272770/storyverse_uploads/g2tphjpm1pcn0hwiewg6.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272772/storyverse_uploads/kdymqmutvn4tsfbpgabk.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272773/storyverse_uploads/mlkv8wi7miiasa5rtfux.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272774/storyverse_uploads/tjsnkhdg9zk6k2ftk7uf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272775/storyverse_uploads/yzyl40ks0fvye3m3daq0.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272776/storyverse_uploads/ylwggsx9ej7rllhk1s1s.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272777/storyverse_uploads/cvuqqrclteu0fbzh5g9w.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272778/storyverse_uploads/ca1asfkvtods4anvymxs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272779/storyverse_uploads/qeyic5ycvfljjxt4s3bs.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272781/storyverse_uploads/a4wdbqx5gmboq4veib9b.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272782/storyverse_uploads/rrozlbaszltolrcbjqby.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272783/storyverse_uploads/ddx6h6j23mlqcwmoq3kq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272784/storyverse_uploads/f7gmq5ux2ouc4cjklqhw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272785/storyverse_uploads/yui7nnvmiscb1avkuy9e.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272786/storyverse_uploads/ffgkjywwh70c9kedsenv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272787/storyverse_uploads/jgvgiexkgei1qdvbqkkf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272788/storyverse_uploads/fj8ddsffxwg9iyqtzfc7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272790/storyverse_uploads/w8etq6uzf1wrwberwklz.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272791/storyverse_uploads/heqfsysoz6o6yke1xgcx.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272792/storyverse_uploads/cef3anbmmmi3ke2ldx0h.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272793/storyverse_uploads/rmwwdjrouigu6fdsgco7.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272794/storyverse_uploads/gmroux5ayeqxhzldruke.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272795/storyverse_uploads/jbvyjwfdsbidfc3tyrkp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272796/storyverse_uploads/ocqx9zoprrzuccq2gb6s.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272797/storyverse_uploads/ovcwe3wbdfjuzfdidykw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272798/storyverse_uploads/zx8ylm2yqvm9igejroju.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272799/storyverse_uploads/ggonfz2xp933xpgybu6p.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272800/storyverse_uploads/rduvdqhorunrvsjllmqy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272801/storyverse_uploads/lecvtdcmfggq7dyuzpny.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272802/storyverse_uploads/ifzpabdrambxc9alwnvw.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272804/storyverse_uploads/fzndsnuqawtevkghjkwt.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272805/storyverse_uploads/b1wekhyfg5arwlqi9xoy.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272806/storyverse_uploads/bnv2vsfovgolzfdnokxc.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272807/storyverse_uploads/dq8fy1bzkafsujwfi8w3.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272808/storyverse_uploads/f4mqjelmk22g5r4j8txq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272809/storyverse_uploads/vjotkky308swaat735yd.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762272810/storyverse_uploads/s4ejjkfkyqvtimx1jhw9.jpg\"]',0,'2025-11-04 09:13:56','2025-11-25 22:43:37',14),(70,26,1.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1762273163/storyverse_uploads/f2j4g8hkjl7euzjwig1d.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273164/storyverse_uploads/jrtxkhqx0eif8oudddas.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273165/storyverse_uploads/o4pljsiymery7trhxsqo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273166/storyverse_uploads/tvkdvf5w8ejfesqcsyib.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273167/storyverse_uploads/mxrnylgjgrdzdjopfl9t.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273168/storyverse_uploads/jom27tjezp4reyaylyvo.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273169/storyverse_uploads/vetmje5hz8xlrru5u33y.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273170/storyverse_uploads/nkewsfq8xcf2nuoptnlv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273171/storyverse_uploads/wsjdrbvhwgmorjrjngvp.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273172/storyverse_uploads/bh5bdekqk8t0yhquwkdi.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273173/storyverse_uploads/wvxatkj60jepklzdtiqg.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273174/storyverse_uploads/wjwuybsjmmjsozmbmphv.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273175/storyverse_uploads/j0wufvwmc0de0wrh4anf.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273176/storyverse_uploads/dtavhfmwh8vzk68kwiql.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273177/storyverse_uploads/smtqh7tpnzilc7qhyibj.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273179/storyverse_uploads/vmctfx94mizino79depq.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273181/storyverse_uploads/yipaayq9a9qd6oiekqsu.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273183/storyverse_uploads/lf8p5kotyoqjq2qasp6d.jpg\", \"https://res.cloudinary.com/dyefom7du/image/upload/v1762273182/storyverse_uploads/v7ma0ctj3izdyar6ypsg.jpg\"]',0,'2025-11-04 09:19:47','2025-12-08 06:08:04',21),(72,8,3.00,'Chapter 3','[\"https://res.cloudinary.com/dyefom7du/image/upload/v1764619197/storyverse_uploads/ulpwbvzqzsfnp82fcgmi.jpg\"]',4,'2025-12-01 12:59:58','2025-12-05 05:18:31',3),(73,8,4.00,NULL,'[\"https://res.cloudinary.com/dyefom7du/image/upload/v1764619491/storyverse_uploads/dkx2jahwd775chjvo5e2.webp\"]',10,'2025-12-01 13:04:51','2025-12-01 13:04:51',0);
/*!40000 ALTER TABLE `chapters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_message_likes`
--

DROP TABLE IF EXISTS `chat_message_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_message_likes` (
  `messageId` int NOT NULL,
  `userId` int NOT NULL,
  PRIMARY KEY (`messageId`,`userId`),
  KEY `userId` (`userId`),
  CONSTRAINT `chat_message_likes_ibfk_1` FOREIGN KEY (`messageId`) REFERENCES `chat_messages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chat_message_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_message_likes`
--

LOCK TABLES `chat_message_likes` WRITE;
/*!40000 ALTER TABLE `chat_message_likes` DISABLE KEYS */;
INSERT INTO `chat_message_likes` VALUES (14,10000000),(15,10000000),(28,10000000),(29,10000000),(59,10000000),(60,10000000),(61,10000000),(89,10000000);
/*!40000 ALTER TABLE `chat_message_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_messages`
--

DROP TABLE IF EXISTS `chat_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `comicId` int DEFAULT NULL,
  `chapterId` int DEFAULT NULL,
  `pageNumber` int unsigned DEFAULT NULL,
  `message` text COLLATE utf8mb4_unicode_ci,
  `imageUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stickerUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `replyToMessageId` int DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `comicId` (`comicId`),
  KEY `chapterId` (`chapterId`),
  KEY `replyToMessageId` (`replyToMessageId`),
  KEY `idx_chat_comic_created` (`comicId`,`createdAt`),
  KEY `idx_chat_chapter_created` (`chapterId`,`createdAt`),
  KEY `idx_chat_messages_chapter_page` (`comicId`,`chapterId`,`pageNumber`),
  CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`),
  CONSTRAINT `chat_messages_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`),
  CONSTRAINT `chat_messages_ibfk_3` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`),
  CONSTRAINT `chat_messages_ibfk_4` FOREIGN KEY (`replyToMessageId`) REFERENCES `chat_messages` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=109 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_messages`
--

LOCK TABLES `chat_messages` WRITE;
/*!40000 ALTER TABLE `chat_messages` DISABLE KEYS */;
INSERT INTO `chat_messages` VALUES (56,10000000,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-11-29 07:53:52'),(57,10000000,NULL,NULL,NULL,'chào mọi người ạ',NULL,NULL,NULL,'2025-11-29 07:53:57'),(58,10000000,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/Veibae_Emoji/10.gif',NULL,'2025-11-29 07:54:01'),(59,10000000,NULL,NULL,NULL,'truyện này hay lắm mấy bạn mua đọc thử đi','https://res.cloudinary.com/dyefom7du/image/upload/v1764428064/storyverse_uploads/bcmedfzqbooclpu32ij5.jpg',NULL,NULL,'2025-11-29 07:54:24'),(60,10000000,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/03.gif',NULL,'2025-11-30 13:56:09'),(61,10000000,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/12.gif',NULL,'2025-12-01 14:24:26'),(62,10000000,24,68,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/06.gif',NULL,'2025-12-02 12:26:24'),(69,10000000,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-02 20:17:06'),(70,10000000,NULL,NULL,NULL,'<img src>',NULL,NULL,NULL,'2025-12-02 20:17:10'),(71,10000000,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/11.gif',NULL,'2025-12-02 20:21:22'),(73,10000000,NULL,NULL,NULL,'Xin chào ',NULL,NULL,NULL,'2025-12-02 20:45:04'),(74,10000000,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-02 20:46:38'),(75,10000006,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-03 06:40:38'),(77,10000000,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-03 07:34:40'),(78,10000006,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-03 07:34:48'),(82,10000000,NULL,NULL,NULL,'hi',NULL,NULL,NULL,'2025-12-05 11:46:02'),(83,10000011,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/10.gif',NULL,'2025-12-08 20:33:52'),(84,10000000,NULL,NULL,NULL,'hii',NULL,NULL,NULL,'2025-12-08 21:39:25'),(85,10000000,NULL,NULL,NULL,'hi hi hi hi i h',NULL,NULL,NULL,'2026-09-18 07:38:06'),(86,10000000,NULL,NULL,NULL,'hiii',NULL,NULL,NULL,'2026-11-26 18:43:35'),(87,10000000,NULL,NULL,NULL,'nà ná na na',NULL,NULL,NULL,'2026-11-30 01:45:31'),(88,10000000,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/19.gif',NULL,'2026-11-30 19:57:36'),(89,10000000,NULL,NULL,NULL,'hi',NULL,NULL,88,'2026-11-30 20:48:37'),(91,10000011,NULL,NULL,NULL,'22',NULL,NULL,NULL,'2026-11-30 23:37:56'),(92,10000011,NULL,NULL,NULL,'chào bủi sángg',NULL,NULL,NULL,'2026-11-30 23:38:04'),(93,10000011,NULL,NULL,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/03.gif',NULL,'2026-11-30 23:38:08'),(94,10000000,4,50,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/07.gif',NULL,'2026-12-01 00:10:18'),(100,10000000,4,50,NULL,NULL,NULL,'/src/components/common/Chat/stickers/%C3%89n/01.gif',NULL,'2026-12-01 01:07:18');
/*!40000 ALTER TABLE `chat_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comic_genres`
--

DROP TABLE IF EXISTS `comic_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comic_genres` (
  `comicId` int NOT NULL,
  `genreId` int NOT NULL,
  PRIMARY KEY (`comicId`,`genreId`),
  KEY `genreId` (`genreId`),
  CONSTRAINT `comic_genres_ibfk_1` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comic_genres_ibfk_2` FOREIGN KEY (`genreId`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comic_genres`
--

LOCK TABLES `comic_genres` WRITE;
/*!40000 ALTER TABLE `comic_genres` DISABLE KEYS */;
INSERT INTO `comic_genres` VALUES (4,1),(5,1),(6,1),(17,1),(18,1),(19,1),(20,1),(21,1),(22,1),(23,1),(24,1),(25,1),(28,1),(29,1),(30,1),(31,1),(32,1),(5,2),(9,2),(10,2),(11,2),(12,2),(16,2),(17,2),(18,2),(19,2),(20,2),(22,2),(23,2),(24,2),(25,2),(26,2),(27,2),(28,2),(29,2),(30,2),(31,2),(32,2),(33,2),(34,2),(35,2),(9,4),(10,4),(11,4),(12,4),(28,4),(29,4),(30,4),(31,4),(6,5),(32,6),(4,7),(5,7),(6,7),(4,8),(5,8),(7,8),(8,8),(9,8),(10,8),(11,8),(12,8),(13,8),(14,8),(15,8),(16,8),(18,8),(19,8),(20,8),(21,8),(24,8),(25,8),(27,8),(28,8),(29,8),(30,8),(31,8),(32,8),(33,8),(35,8),(9,9),(10,9),(11,9),(12,9),(13,9),(14,9),(15,9),(16,9),(17,9),(18,9),(19,9),(20,9),(32,9),(35,9),(32,11),(6,14),(7,14),(9,14),(10,14),(11,14),(12,14),(16,14),(19,14),(20,14),(21,14),(22,14),(24,14),(28,14),(29,14),(30,14),(31,14),(32,14),(33,14),(34,14),(35,14),(8,16),(4,17),(5,17),(6,17),(17,17),(18,17),(19,17),(20,17),(21,17),(22,17),(23,17),(25,17),(29,17),(30,17),(32,17),(33,17),(8,19),(21,19),(20,20),(31,20),(32,20),(18,21),(22,21),(26,21),(28,21),(29,21),(30,21),(32,21),(28,25),(29,25),(30,25),(31,25),(32,25),(35,25),(8,26),(26,26),(7,28),(23,29),(20,31),(22,31),(23,31),(25,31),(26,31),(27,31),(28,31),(4,32),(8,32),(21,32),(33,32),(34,32),(35,32),(32,33),(21,34),(26,34),(8,35),(20,35),(21,35),(7,36),(26,36),(31,36),(17,37),(18,37),(19,37),(20,37),(25,37),(7,38),(8,38),(24,41),(25,41),(25,42),(22,45),(23,45),(24,45),(35,45),(21,46),(26,46),(4,48),(5,48),(6,48),(7,48),(9,48),(10,48),(11,48),(12,48),(13,48),(14,48),(15,48),(16,48),(17,48),(19,48),(22,48),(23,48),(29,48),(30,48),(22,49),(5,50),(6,50),(21,50),(31,50),(26,51),(17,53),(18,53),(19,54),(20,54);
/*!40000 ALTER TABLE `comic_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comics`
--

DROP TABLE IF EXISTS `comics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comics` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `coverImageUrl` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'https://via.placeholder.com/200x300',
  `status` enum('Ongoing','Completed','Dropped') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'Ongoing',
  `isDigital` tinyint(1) DEFAULT '1',
  `price` decimal(10,2) DEFAULT '0.00',
  `stockQuantity` int unsigned NOT NULL DEFAULT '0',
  `costPrice` decimal(15,2) NOT NULL DEFAULT '0.00',
  `lowStockThreshold` int unsigned NOT NULL DEFAULT '10',
  `soldCount` int DEFAULT '0',
  `viewCount` int DEFAULT '0',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_title` (`title`),
  KEY `idx_author` (`author`),
  KEY `idx_status` (`status`),
  KEY `idx_comics_digital_views` (`isDigital`,`viewCount`),
  KEY `idx_comics_physical_stock` (`isDigital`,`stockQuantity`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comics`
--

LOCK TABLES `comics` WRITE;
/*!40000 ALTER TABLE `comics` DISABLE KEYS */;
INSERT INTO `comics` VALUES (4,'VÕ LUYỆN ĐỈNH PHONG','QZBOY','Bộ truyện kể về hành trình của Dương Khai, từ một tạp dịch thấp kém, nhờ vào một quyển sách đen mà từng bước tu luyện, trở thành cường giả đứng đầu vũ trụ.','https://res.cloudinary.com/dyefom7du/image/upload/v1761822353/storyverse_uploads/cxu4rwseazpsi2yo2e0b.png','Ongoing',1,0.00,0,0.00,10,0,60719,'2025-10-30 04:05:57','2026-12-01 19:37:57'),(5,'CHÀNG RỂ MẠNH NHẤT LỊCH SỬ','Cao Điểm Trầm Mặc','Thẩm Lãng, một bác sĩ bị hủy dung, khi chết đã ước để được trọng sinh thành người đẹp trai nhất thế giới, trở thành chàng rể của một gia tộc võ lâm danh tiếng, đối mặt với những thử thách khó nhằn, và khám phá những bí mật về thế giới võ lâm. Anh chàng không chỉ chiến đấu để bảo vệ người thân, mà còn phải đấu tranh với lòng tham và quyền lực, tìm kiếm tình bạn và lòng trung thành trong một thế giới đầy rẫy những cạm bẫy.','https://res.cloudinary.com/dyefom7du/image/upload/v1761840728/storyverse_uploads/ftypiftyyhg8mo8kpob6.jpg','Ongoing',1,0.00,0,0.00,10,0,21232,'2025-10-30 09:13:03','2026-12-01 21:57:07'),(6,'TA CÓ MỘT SƠN TRẠI','Cáp Mô Đại Vương','Ta Có Một Sơn Trại là câu chuyện về một người đàn ông bình thường, vô tình trở thành chủ một sơn trại. Anh ta không có tham vọng bá chủ thiên hạ, cũng không có ý định trở thành anh hùng. Anh ta chỉ muốn sống một cuộc sống bình yên, cùng với những người bạn của mình. Nhưng cuộc sống ở sơn trại không hề nhàm chán. Mỗi ngày đều có những chuyện dở khóc dở cười, những thử thách bất ngờ, và những niềm vui nho nhỏ. Anh ta phải đối mặt với những kẻ thù từ bên ngoài, nhưng cũng phải giải quyết những mâu thuẫn nội bộ.','https://res.cloudinary.com/dyefom7du/image/upload/v1761868249/storyverse_uploads/dnxvhs3kxkog80noemk8.jpg','Ongoing',1,0.00,0,0.00,10,0,5911,'2025-10-30 16:51:43','2026-12-01 15:04:35'),(7,'HOÁN ĐỔI DIỆU KÌ','QZ','Nhân vật chính của chúng ta, Park Huyng Suk, một tên béo cận đụt trĩ xấu xí, là mục tiêu hàng đầu cho những màn bắt nạt ở trường học. Tuy nhiên một ngày, có một phép màu nào đó đã xảy ra làm thay đổi mọi thứ. Hãy cùng đến với PhantomLimo để biết được phép màu đó là gì nhé!','https://res.cloudinary.com/dyefom7du/image/upload/v1761872812/storyverse_uploads/hk5lrexdmid6q0bu5eec.png','Ongoing',1,0.00,0,0.00,10,0,11317,'2025-10-30 18:07:57','2025-12-08 06:11:40'),(8,'MINAMOTO-KUN MONOGATARI','Inaba Minori',NULL,'https://res.cloudinary.com/dyefom7du/image/upload/v1761874442/storyverse_uploads/xvr4vck9j5jn3bis98cs.jpg','Ongoing',1,0.00,0,0.00,10,0,3743,'2025-10-30 18:34:06','2026-11-30 18:21:38'),(9,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','Fujiko F. Fujio','Bắt đầu hành trình phiêu lưu đầu tiên đầy cảm xúc của Doraemon và Nobita! Khi Nobita vô tình tìm thấy một quả trứng khủng long và nuôi lớn chú khủng long Pisuke, cậu cùng các bạn bị cuốn vào chuyến phiêu lưu xuyên thời gian trở về kỷ Phấn Trắng. Một câu chuyện cảm động về tình bạn, lòng dũng cảm và ước mơ khám phá thế giới cổ đại!','https://res.cloudinary.com/dyefom7du/image/upload/v1765060625/storyverse/comics/vol_1_chu_khung_long_cua_nobita/covers/lf8xizdirqwcihox9pz8.webp','Ongoing',0,20000.00,17,12000.00,10,63,51,'2025-10-30 19:08:21','2026-12-01 19:01:54'),(10,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN','Fujiko F. Fujio','Một chuyến phiêu lưu thám hiểm đại dương đầy kỳ thú bắt đầu! ? Khi Doraemon và Nobita phát hiện ra một thành phố bí ẩn dưới đáy biển, họ vô tình bị cuốn vào cuộc chiến giữa loài người và cư dân đại dương. Với những bảo bối thần kỳ, nhóm bạn phải vượt qua muôn trùng nguy hiểm để bảo vệ hòa bình cho cả hai thế giới. Câu chuyện kết hợp tuyệt vời giữa phiêu lưu, khoa học viễn tưởng và thông điệp bảo vệ môi trường biển!','https://res.cloudinary.com/dyefom7du/image/upload/v1765060572/storyverse/comics/vol_4_nobita_va_lau_dai_duoi_day_bien/covers/x0cikxjjj9tqi2l63nth.webp','Ongoing',0,20000.00,10,12000.00,10,17,20,'2025-10-30 19:10:17','2026-11-30 19:13:59'),(11,'VOL.5 NOBITA VÀ CHUYẾN PHIÊU LƯU VÀO XỨ QUỶ','Fujiko F. Fujio','Khi Nobita tình cờ mở ra một cánh cổng dẫn đến thế giới của ma thuật và quỷ dữ, nhóm bạn Doraemon bước vào hành trình gay cấn nhất từ trước đến nay! ?‍♂️\nTrong thế giới nơi phép thuật ngự trị, họ phải đối đầu với các thế lực hắc ám để giải cứu những sinh vật hiền lành và khôi phục hòa bình cho vương quốc.\nMột câu chuyện đậm màu sắc kỳ ảo, vừa ly kỳ vừa cảm động, ca ngợi lòng dũng cảm, tình bạn và niềm tin vào điều tốt đẹp.','https://res.cloudinary.com/dyefom7du/image/upload/v1765060538/storyverse/comics/vol_5_nobita_va_chuyen_phieu_luu_vao_xu_quy/covers/zeszbhqzqdwbpfvtpwk6.webp','Ongoing',0,20000.00,10,12000.00,10,6,6,'2025-10-30 19:12:21','2026-11-30 19:14:07'),(12,'VOL.7 NOBITA VÀ BINH ĐOÀN NGƯỜI SẮT','Fujiko F. Fujio','Thế giới đứng trước nguy cơ bị người máy xâm chiếm! Doraemon và nhóm bạn phải lập “đội quân tí hon” để chiến đấu bảo vệ Trái Đất. Một câu chuyện gay cấn, kịch tính và giàu cảm xúc – minh chứng cho sức mạnh đoàn kết và niềm tin không bỏ cuộc!','https://res.cloudinary.com/dyefom7du/image/upload/v1765060440/storyverse/comics/vol_7_nobita_va_binh_doan_nguoi_sat/covers/ovqkqaopasjtke4gph6n.webp','Ongoing',0,20000.00,10,12000.00,10,13,24,'2025-10-30 19:13:21','2026-11-30 19:14:08'),(13,'VOL.1 SHIN CẬU BÉ BÚT CHÌ','Yoshito Usui & UY Studio',NULL,'https://res.cloudinary.com/dyefom7du/image/upload/v1765060403/storyverse/comics/vol_1_shin_cau_be_but_chi/covers/u8reby0jvmcxciyw0u0n.webp','Ongoing',0,22500.00,10,13500.00,10,8,18,'2025-10-30 19:25:08','2026-11-30 19:13:56'),(14,'VOL.7 SHIN CẬU BÉ BÚT CHÌ','Yoshito Usui & UY Studio',NULL,'https://res.cloudinary.com/dyefom7du/image/upload/v1765060384/storyverse/comics/vol_7_shin_cau_be_but_chi/covers/rjfgqlogsfcyieeej34e.webp','Ongoing',0,22500.00,10,13500.00,10,6,12,'2025-10-30 19:25:39','2026-11-30 19:14:04'),(15,'VOL.22 SHIN CẬU BÉ BÚT CHÌ','Yoshito Usui & UY Studio',NULL,'https://res.cloudinary.com/dyefom7du/image/upload/v1765060330/storyverse/comics/vol_22_shin_cau_be_but_chi/covers/tlg1gmwiwmrnwd5xqmva.webp','Ongoing',0,22500.00,10,13500.00,10,9,6,'2025-10-30 19:26:24','2026-11-30 19:14:01'),(16,'VOL.72 SHIN CẬU BÉ BÚT CHÌ','Yoshito Usui & UY Studio',NULL,'https://res.cloudinary.com/dyefom7du/image/upload/v1765060295/storyverse/comics/vol_72_shin_cau_be_but_chi/covers/vcdpqaoeuin10lsqvgk4.webp','Ongoing',0,22500.00,10,13500.00,10,3,16,'2025-10-30 19:26:53','2026-11-30 19:14:10'),(17,'WORLD WAR HULK','Marvel Studio','\"World War Hulk\" bắt đầu với sự trở lại của Hulk về Trái Đất. Anh ta mạnh mẽ và thông minh hơn bao giờ hết, tỏa ra năng lượng gamma khổng lồ (được gọi là trạng thái \"Worldbreaker\") và bị thúc đẩy bởi cơn thịnh nộ lạnh lẽo. Mục tiêu của anh ta rất đơn giản: khiến Illuminati phải trả giá vì đã phá hủy thế giới của anh ta và giết chết gia đình anh ta.','https://res.cloudinary.com/dyefom7du/image/upload/v1761891660/storyverse_uploads/dsfudxdau8op2yuihom4.jpg','Ongoing',1,0.00,0,0.00,10,0,57018,'2025-10-30 23:22:34','2026-11-30 20:57:45'),(18,'DEADPOOL VOL.5','Marvel Studio','Tiếp nối sau các sự kiện thay đổi vũ trụ của Secret Wars, tập này đưa Wade Wilson, hay còn gọi là Deadpool, vào một vị trí chưa từng có. Anh ta đã đạt được sự nổi tiếng và giàu có toàn cầu, một phần là nhờ doanh số bán hàng hóa và công việc lính đánh thuê thành công. Tận dụng điều này, Deadpool thành lập \"Heroes for Hire\", tạo ra một đội nhượng quyền thương mại có tên là \"Mercs for Money\" (ban đầu có các nhân vật như Solo, Slapstick, Foolkiller, Stingray và Terror Inc. mặc trang phục giống Deadpool). Anh ta thành công đến mức thậm chí còn tài trợ cho Avengers Unity Division, mặc dù tư cách thành viên thực tế của anh ta thường hỗn loạn và tranh chấp. Giữa sự nổi tiếng, anh ta cũng cố gắng duy trì các mối quan hệ, đặc biệt là với con gái mình, Ellie Camacho, và người vợ là nữ hoàng quái vật, Shiklah. Đặc vụ Preston của S.H.I.E.L.D. vẫn là một đồng minh quan trọng.','https://res.cloudinary.com/dyefom7du/image/upload/v1761894918/storyverse_uploads/lcmb0o0g7buytliiqsff.jpg','Ongoing',1,0.00,0,0.00,10,0,78574,'2025-10-31 00:15:58','2026-11-26 18:31:10'),(19,'JUSTICE LEAGUE (NEW 52)','DC Studio','Với việc Justice League bị đánh bại dưới tay Enchantress, Madame Xanadu phải tập hợp những anh hùng ma thuật mạnh mẽ và kỳ lạ nhất thế giới để ngăn chặn những điềm báo về ngày tận thế của bà ta trở thành hiện thực! Tập ​​hợp những người như John Constantine, Zatanna, Shade và Deadman, đội quân không giống ai này sẽ buộc phải gạt bỏ những bất đồng để cứu thế giới. Không bao giờ là người chơi đẹp, Constantine và nhóm sẽ tan rã hết lần này đến lần khác, chỉ để đoàn kết lại khi thế giới cần họ nhất. Cùng với những người như ma cà rồng hàng thế kỷ, Black Orchid và Frankenstein, Đặc vụ của S.H.A.D.E., trong số nhiều người khác, một số sẽ sống, nhiều người sẽ chết, nhưng cùng nhau, có lẽ họ có thể cứu thế giới này!','https://res.cloudinary.com/dyefom7du/image/upload/v1761895312/storyverse_uploads/eqylfanhfza2yunj4iwv.jpg','Ongoing',1,0.00,0,0.00,10,0,5718,'2025-10-31 00:21:56','2026-09-18 07:39:41'),(20,'THE LEGEND OF WONDER WOMAN','DC Studio','Một miniseries WONDER WOMAN mới gồm 9 tập bắt đầu ở đây với một câu chuyện được viết và phác thảo bởi Renae De Liz (The Last Unicorn)! Ban đầu chỉ có hỗn loạn. Nhưng Hippolyta, Nữ hoàng của Amazons, đã nhìn thấy một tương lai tốt đẹp hơn—và cuối cùng, con gái của bà sẽ được định sẵn để mang thế giới mới đó vào cuộc sống! Tuy nhiên, trước khi số phận cuối cùng của mình được hé lộ, Diana xứ Themyscira phải học những bài học quan trọng của tuổi thơ người Amazon!','https://res.cloudinary.com/dyefom7du/image/upload/v1761895625/storyverse_uploads/ixya4rmmxgyg96d5t9d6.jpg','Ongoing',1,0.00,0,0.00,10,0,9647,'2025-10-31 00:27:07','2025-11-27 13:17:33'),(21,'SEIREI GENSOUKI - KÝ SỰ LINH HỒN','QZ','Amakawa Haruto, 1 thanh niên đã chết trước khi kịp tái ngộ với người bạn thời thơ ấu đã mất tích cách đây 5 năm của mình. Rio là một cậu bé sống trong khu ổ chuột nung nấu ý định trả thù cho người mẹ đã bị giết ngay trước mặt cậu khi cậu chỉ vừa 5 tuổi. Trái đất và thế giới khác, hai kẻ khác nhau hoàn toàn nhưng giờ đây kí ức và nhân cách của Haruto đã tái sinh vào trong cơ thể của Rio. Dù kí ức và nhận thức của cả hai có chút hỗn loạn nhưng giờ đây Rio (Haruto) quyết định sẽ sống ở thế giới mới này. Cùng với kí ức của Haruto, Rio đã thức tỉnh \"Sức mạnh đặc biệt\" và nếu dùng được nó thành thạo thì cậu sẽ có một cuộc sống tốt đẹp hơn. Nhưng trước đó thì cậu đụng phải một vụ bắt cóc có liên quan tới hai nàng công chúa của Vương Quốc Bertram nơi cậu đang sinh sống ...','https://res.cloudinary.com/dyefom7du/image/upload/v1761931792/storyverse_uploads/rnwngdmzteqwxtzpufde.jpg','Ongoing',1,0.00,0,0.00,10,0,15993,'2025-10-31 10:30:58','2026-12-01 14:27:48'),(22,'ĐẠI TƯỢNG VÔ HÌNH','Phan Kỳ Động Mạn','Trong một lần đi giao hàng bị tai nạn xe, nữ chính đã bị một yêu linh tên \"Nhân Tiêu\" dung hợp vào người. Trong lúc sợ hãi, tuyệt vọng nhất thì có một thanh niên xuất hiện cứu cô ta về hiện thế. Yêu linh không trục xuất được, nên nữ chính đã cùng thanh niên đấy đồng hành cùng nhau trên con đường trừ yêu diệt ác. Hãy cùng đến PhantomLimo để tham gia trừ yêu cùng họ nhé!','https://res.cloudinary.com/dyefom7du/image/upload/v1762269898/storyverse_uploads/xbxnq2qs0gci5hroxqwq.png','Ongoing',1,0.00,0,0.00,10,0,5006,'2025-11-04 08:25:59','2025-12-07 07:54:56'),(23,'ĐẤU LA ĐẠI LỤC 4','Đường Gia Tam Thiếu','Trong phần 4 của Đấu La Đại Lục, hành trình võ đạo nối tiếp sau hàng ngàn năm băng giá khi mọi thứ tưởng chừng đã lụi tàn. Khi Liên bang Đấu La thực hiện nhiệm vụ khảo sát tại vùng Cực Bắc Chi Địa, đội khoa học bất ngờ phát hiện một quả trứng với hoa văn vàng bạc đặc sắc. Qua quá trình kiểm tra và ấp trứng, họ không ngờ vào lúc nào quả trứng ấy lại nở ra một đứa trẻ - một sinh linh giống loài người nhưng ẩn chứa sức mạnh và định mệnh bí ẩn. Sự kiện này không chỉ khởi nguồn cho một chương mới đầy hứa hẹn mà còn báo hiệu sự phục hưng của truyền thuyết võ đạo cổ xưa, khi đứa trẻ được cho là chìa khóa mở ra những bí mật của quá khứ và tương lai. Cùng với sự trỗi dậy của các phe phái, các liên minh và mâu thuẫn nội tại, số phận của võ lâm bắt đầu bước vào một thời kỳ quyết định, nơi mà mỗi nhân vật - dù đồng minh hay đối thủ - sẽ phải lựa chọn và chứng minh sức mạnh tinh thần cùng cá tính kiên cường của mình.\n','https://res.cloudinary.com/dyefom7du/image/upload/v1762271760/storyverse_uploads/onywncfsjjr8vhik9wr5.jpg','Ongoing',1,0.00,0,0.00,10,0,1547,'2025-11-04 08:56:31','2025-12-07 07:55:00'),(24,'ONE PUNCH MAIN','One','Thánh Phồng Tôm, Một đấm là nằm, v.v... Tất cả những biệt danh đó nhằm ám chỉ đến tên hói Saitama, người rèn luyện bản thân mình đến hói cả đầu để trở thành siêu anh hùng. Hãy đến với PhantomLimo để xem có bao nhiêu main sẽ bị thay bởi boss nhé!','https://res.cloudinary.com/dyefom7du/image/upload/v1762272091/storyverse_uploads/lscfngqsv430fi4xyijn.jpg','Ongoing',1,0.00,0,0.00,10,0,5794,'2025-11-04 09:01:34','2026-12-01 19:03:31'),(25,'SHANG-RILA FRONTIER','FUJI Ryousuke - Kata Rina','Hizutome Rakuro là một game thủ đặc biệt chuyên thử sức với các tựa game rác (kusoge). Sau hàng loạt những trải nghiệm \"khổ sở\" này, Rakuro quyết định đổi gió bằng cách thử chơi Shangri-La Frontier, một VRMMORPG siêu nổi tiếng với chất lượng đỉnh cao hoàn toàn trái ngược với những game cậu từng biết. Trong thế giới này, với tên gọi \"Sunraku\", Rakuro tận dụng những kỹ năng và kinh nghiệm hiếm có của một game thủ dày dạn để nhanh chóng vượt qua các thử thách, chạm trán với những quái vật huyền thoại, gặp gỡ nhiều đồng đội thú vị và dần dần trở thành một hiện tượng trong cộng đồng người chơi. Từ đây, hành trình phiêu lưu của Sunraku bắt đầu mở ra, hé lộ những bí mật lớn ẩn sâu trong thế giới Shangri-La Frontier.','https://res.cloudinary.com/dyefom7du/image/upload/v1762272451/storyverse_uploads/qm3phtszdti8pq7ksfl3.jpg','Ongoing',1,0.00,0,0.00,10,0,7562,'2025-11-04 09:07:37','2026-12-01 19:03:37'),(26,'MÙA HÈ HIKARU RA ĐI','QZBOY','\"Vậy là Hikaru không còn nữa... Nếu đúng là vậy thì...\" Yoshiki và Hikaru là hai cậu bé sống trong một ngôi làng nào đó. Họ cùng tuổi và luôn ở bên nhau khi lớn lên. Nhưng một ngày nọ, Yoshiki nhận ra rằng \"một thứ gì đó khác\" đã thay thế Hikaru. Ngay cả sau khi biết được điều này, Yoshiki vẫn muốn họ ở bên nhau. Và thế là cuộc sống của cậu với \"thứ gì đó\" trông giống như bạn của mình bắt đầu. Cùng lúc đó, những sự cố kỳ lạ liên tục xảy ra trong ngôi làng...','https://res.cloudinary.com/dyefom7du/image/upload/v1762272974/storyverse_uploads/c2veamhbd7wwykvb4phv.png','Ongoing',1,0.00,0,0.00,10,0,82,'2025-11-04 09:16:58','2026-12-01 21:09:56'),(27,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn','Huỳnh Thái Ngọc','Truyện Tranh Hài Hước: Thỏ Bảy Màu mang đến những mẩu chuyện tranh độc đáo với phong cách hài hước, châm biếm và sáng tạo. Đây là lựa chọn hoàn hảo cho những ai yêu thích sự giải trí và tiếng cười.','https://res.cloudinary.com/dyefom7du/image/upload/v1765060250/storyverse/comics/tho_bay_mau_va_nhung_nguoi_nghi_no_la_ban/covers/h1wqv3xzoldcf5iyhdwp.webp','Ongoing',0,79000.00,10,47500.00,10,39,80,'2025-11-28 11:14:06','2026-11-30 19:13:48'),(28,'DRAGONBALL Z - CUỘC CHIẾN CỦA NHỮNG VỊ THẦN','Akira Toriyama','Đại đế tàn bạo nhất vũ trụ một thời – Frieza đã hồi sinh nhờ phép màu của rồng thần. Với quyết tâm trả thù lũ Saiya khi xưa đã dám đẩy mình xuống địa ngục, hắn ngày đêm khổ luyện để đạt tới sức mạnh mới và một lần nữa đổ bộ xuống Trái Đất. Goku, Vegeta và các bạn sẽ phải đối phó với kẻ thù thâm hiểm nhất từ trước tới nay. “Sức mạnh mới” của Frieza là gì? Liệu vận mệnh của Trái Đất có bị đe dọa?','https://res.cloudinary.com/dyefom7du/image/upload/v1765060200/storyverse/comics/dragonball_z_-_cuoc_chien_cua_nhung_vi_than/covers/dxqufnevivlyyako1f2s.webp','Ongoing',0,80000.00,10,48000.00,10,27,22,'2025-11-28 11:39:07','2026-11-30 19:14:05'),(29,'Nobita và viện bảo tàng bảo bối','Fujiko F. Fujio','Câu chuyện về chuyến phiêu lưu ở Viện bảo tàng bảo bối của nhóm Doraemon và những người bạn.','https://res.cloudinary.com/dyefom7du/image/upload/v1765060143/storyverse/comics/nobita_va_vien_bao_tang_bao_boi/covers/r6syhklaqjqkgxszml2j.webp','Ongoing',0,75000.00,10,45000.00,10,8,10,'2025-11-28 11:43:04','2026-11-30 19:14:02'),(30,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ','Fujiko F. Fujio','Câu chuyện bắt đầu từ việc Nobita muốn biến giấc mơ thế giới phép thuật thành hiện thực. Cậu đã nhờ Doraemon dùng \"Tủ điện thoại yêu cầu\" thực hiện giấc mơ. Nhưng trớ trêu thay thế giới này lại không đẹp và yên bình như cậu nghĩ. Cậu phải cùng các bạn chống lại tên Quỷ vương Demaon để cứu lấy thế giới phép thuật.','https://res.cloudinary.com/dyefom7du/image/upload/v1765059960/storyverse/comics/tan_nobita_va_chuyen_phieu_luu_vao_xu_quy/covers/pmp6yfl2l8rmskac9jox.webp','Ongoing',0,81800.00,10,30000.00,10,18,30,'2025-11-28 11:47:19','2026-11-30 19:13:17'),(31,'Your Name (Light Novel)','Makoto Shinkai','Mitsuha là nữ sinh trung học sống ở vùng quê hẻo lánh. Một ngày nọ, cô mơ thấy mình ở Tokyo trong một căn phòng xa lạ, biến thành con trai, gặp những người bạn chưa từng quen biết.\nTrong khi đó ở một nơi khác, Taki, một nam sinh trung học người Tokyo lại mơ thấy mình biến thành con gái, sống ở vùng quê hẻo lánh.\nCuối cùng hai người họ nhận ra đang bị hoán đổi với nhau qua giấc mơ. Kể từ lúc hai con người xa lạ ấy gặp nhau, bánh xe số phận bắt đầu chuyển động.\nĐây là phiên bản tiểu thuyết của bộ phim hoạt hình Your Name., do chính đạo diễn Shinkai Makoto chấp bút.','https://res.cloudinary.com/dyefom7du/image/upload/v1765059912/storyverse/comics/your_name_light_novel_/covers/otjgvlrahrtpjbx54fk3.webp','Ongoing',0,72000.00,10,42500.00,10,5,10,'2025-11-28 11:54:32','2026-11-30 19:14:23'),(32,'Thanh Gươm Diệt Quỷ - Tập 10 - Người Và Quỷ','Koyoharu Gotouge','Thanh Gươm Diệt Quỷ - Kimetsu No Yaiba - Tập 10 - Người Và Quỷ Con quỷ oiran có tên Daki đang thống trị cả khu phố hoa! Sau khi thu hồi lại obi đang nắm giữ một phần sức mạnh, Daki quay ra tấn công Tanjiro với 100% sức lực!! Tanjiro cũng đáp lại bằng điệu Hỏa thần thần lạc, nhưng liệu đã quá giới hạn của cậu!? Nezuko và Uzui cũng tham chiến thay cho Tanjiro, trận chiến với quỷ Thượng huyền đã lên đến hồi cao trào và những diễn biến không thể đoán trước…!! “Xin chào, tôi là Gotouge đây! Tập 10 đã được phát hành rồi! Tất cả đều là nhờ có mọi người ủng hộ. Tôi thực sự biết ơn và cảm kích khi nhận được rất nhiều thư từ và quà tặng từ độc giả. “Tôi đã ủng hộ nó suốt nè!” - hãy tâm niệm như vậy và ưỡn ngực tự hào các bạn nhé!! Tôi sẽ nâng cao sức chiến đấu, giữ vững tấn công và phòng thủ, cố gắng hết sức vì sự ủng hộ của các bạn!!','https://res.cloudinary.com/dyefom7du/image/upload/v1765059839/storyverse/comics/thanh_guom_diet_quy_-_tap_10_-_nguoi_va_quy/covers/o8vggtyutbbwfp9rig5t.webp','Ongoing',0,30000.00,10,18000.00,10,21,4,'2025-11-28 11:58:48','2026-11-30 19:14:00'),(33,'Khu Rừng Đom Đóm','Yuki Midorikawa','Trong khi chạy vào khu rừng của thần linh và yêu quái ở quê nội, cô bé Hotaru đã bị lạc và ngồi khóc. May mắn thay, cô được một linh hồn của cậu thiếu niên đeo mặt nạ dẫn ra khỏi rừng. Từ đó hai người nhanh chóng làm bạn cùng nhau, tuy nhiên, cô bé (cũng như loài người nói chung) tuyệt đối không được chạm vào cậu, nếu không cậu sẽ bị tan biến mãi mãi. Cậu thiếu niên là một đứa trẻ bị bỏ trong rừng từ rất lâu về trước. Thần Núi thương tình, đã hóa phép cho cậu sống lại nhưng chỉ cần bị con người đụng nhẹ, bùa chú sẽ biến mất và cậu sẽ chết. Mỗi kì nghỉ hè, cô bé đều đến khu rừng thăm cậu. Mãi khi học cấp ba, cô nhận ra mình đã yêu linh hồn ấy. Cả hai bắt đầu khao khát được chạm vào nhau và ôm lấy nhau.\n\nMột tình yêu tuyệt đẹp nhưng quá đỗi mong manh tựa như những con đóm đóm mùa hè, chỉ sống một thời gian thật ngắn rồi mất đi.','https://res.cloudinary.com/dyefom7du/image/upload/v1765059247/storyverse/comics/khu_rung_dom_dom/covers/zrximkeip7ekj3u3ljoc.webp','Ongoing',0,74500.00,9,45000.00,10,3,15,'2025-11-28 12:01:24','2026-12-01 21:05:59'),(34,'5 Centimet Trên Giây','Makoto Shinkai','Bằng giọng văn tinh tế, truyền cảm, Năm centimet trên giây mang đến những khắc họa mới về tâm hồn và khả năng tồn tại của cảm xúc, bắt đầu từ tình yêu trong sáng, ngọt ngào của một cô bé và cậu bé. Ba giai đoạn, ba mảnh ghép, ba ngôi kể chuyện khác nhau nhưng đều xoay quanh nhân vật nam chính, người luôn bị ám ảnh bởi kí ức và những điều đã qua…\n\nKhác với những câu chuyện cuốn bạn chạy một mạch, truyện này khó mà đọc nhanh. Ngón tay bạn hẳn sẽ ngừng lại cả trăm lần trên mỗi trang sách. Chỉ vì một cử động rất khẽ, một câu thoại, hay một xúc cảm bất chợt có thể sẽ đánh thức những điều tưởng chừng đã ngủ quên trong tiềm thức, như ngọn đèn vừa được bật sáng trong tâm trí bạn. Và rồi có lúc nó vượt quá giới hạn chịu đựng, bạn quyết định gấp cuốn sách lại chỉ để tận hưởng chút ánh sáng từ ngọn đèn, hay đơn giản là để vết thương trong lòng mình có thời gian tự tìm xoa dịu.','https://res.cloudinary.com/dyefom7du/image/upload/v1765059136/storyverse/comics/5_centimet_tren_giay/covers/hxrjve5eon3mscoy22qt.webp','Ongoing',0,81000.00,10,48500.00,5,12,15,'2025-11-28 12:06:03','2026-11-30 19:14:40'),(35,'Đứa con của thời tiết','Makoto Shinkai','Tình thơ, gặp gỡ và chia ly là những vòng sóng đồng tâm trong thế giới Shinkai Makoto.\n\nTừng có cô Yuki chia tay Takao ở Khu vườn ngôn từ để đến dạy văn cho Mitsuha ở Your Name.\n\nNay lại có Mitsuha và Taki chia tay Your Name. để sang ĐỨA CON CỦA THỜI TIẾT, gặp gỡ các tâm sóng mới là Hina và Hodaka.\n\nĐứa con của thời tiết phác ra thương yêu cô đọng giữa hoang mang của đô thị lớn và ngặt nghèo hơn, là giữa hoang mang của một thời đại biến đổi khí hậu bấp bênh.\n\nVì một sự cố tình cờ, Hina được tạo hóa ban cho năng lực đặc biệt: làm nắng. Năng lực ấy càng thêm nhiệm màu khi đặt vào bối cảnh Nhật Bản hứng mưa triền miên, mưa đến mức vòm trời âm u trở thành cơm bữa, nước dâng gặm dần các đảo, và Tokyo có nguy cơ biến thành đô thị kênh đào.\n\nNhưng đến đây, phong cách song hành nhất quán của Shinkai lại trỗi dậy. Trong lạc có bi, trong hạnh phúc sẵn chia ly, được ban phép màu ắt phải đánh đổi. Đứa con của thời tiết cũng không thể tùy ý tắt bật nắng mưa mà không phải trả giá gì. Theo sau một lần làm nắng, là chất chứa hàng chuỗi ăn mòn, hối hận, mạo hiểm, giải cứu, và đằng đẵng cách xa.\n\nCũng như Your Name., ĐỨA CON CỦA THỜI TIẾT tiếp tục đan cài giữa truyền thống và hiện đại, huyền thoại và thực tế, nguy cơ và mộng ước, thiên tai và con người… nhưng có điểm khác là, lần đầu tiên hạnh phúc cá nhân đã được nhấn mạnh, nhân vật đã bứt mình khỏi tâm thế bao la vì mọi người.','https://res.cloudinary.com/dyefom7du/image/upload/v1765059030/storyverse/comics/dua_con_cua_thoi_tiet/covers/eebnhjbfrkddpppoh4qr.webp','Ongoing',0,78900.00,0,0.00,10,5,82,'2025-11-28 12:08:48','2026-12-01 19:10:54');
/*!40000 ALTER TABLE `comics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comment_likes`
--

DROP TABLE IF EXISTS `comment_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comment_likes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `commentId` int NOT NULL,
  `userId` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_comment_like` (`commentId`,`userId`),
  KEY `comment_likes_ibfk_2` (`userId`),
  CONSTRAINT `comment_likes_ibfk_1` FOREIGN KEY (`commentId`) REFERENCES `comments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comment_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comment_likes`
--

LOCK TABLES `comment_likes` WRITE;
/*!40000 ALTER TABLE `comment_likes` DISABLE KEYS */;
INSERT INTO `comment_likes` VALUES (8,6,10000000,'2025-12-05 14:29:11'),(9,7,10000000,'2025-12-05 14:29:12'),(11,13,10000000,'2025-12-07 15:37:43');
/*!40000 ALTER TABLE `comment_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `postId` int NOT NULL,
  `userId` int NOT NULL,
  `parentId` int DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `imageUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stickerUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_comment_parent` (`parentId`),
  KEY `comments_ibfk_1` (`postId`),
  KEY `comments_ibfk_2` (`userId`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comment_parent` FOREIGN KEY (`parentId`) REFERENCES `comments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES (5,6,10000000,NULL,'mn ủng hộ nhaa',NULL,NULL,'2025-11-30 13:34:12'),(6,9,10000000,NULL,'',NULL,'/src/components/common/Chat/stickers/%C3%89n/18.gif','2025-11-30 14:16:04'),(7,9,10000000,6,'hi',NULL,NULL,'2025-12-02 17:10:04'),(13,12,10000000,NULL,'hi',NULL,NULL,'2025-12-07 15:37:39'),(14,6,10000000,NULL,'hi',NULL,'/src/components/common/Chat/stickers/%C3%89n/17.gif','2026-09-18 07:41:02');
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaints`
--

DROP TABLE IF EXISTS `complaints`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaints` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `complaintType` enum('ORDER','RECHARGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ORDER',
  `orderId` int DEFAULT NULL,
  `transactionId` int DEFAULT NULL,
  `transactionCode` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `packId` int DEFAULT NULL,
  `rechargeAmount` decimal(15,2) DEFAULT NULL,
  `reason` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OTHER',
  `requestedResolution` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OTHER',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `images` json DEFAULT NULL COMMENT 'Lưu mảng URL ảnh',
  `video` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','PROCESSING','RESOLVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `resolutionType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `compensatedCoins` int unsigned DEFAULT NULL,
  `compensatedAt` timestamp NULL DEFAULT NULL,
  `adminReply` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `adminId` int DEFAULT NULL,
  `resolvedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `orderId` (`orderId`),
  KEY `idx_complaints_status_created` (`status`,`createdAt`),
  KEY `idx_complaints_type_status` (`complaintType`,`status`,`createdAt`),
  KEY `idx_complaints_transaction` (`transactionId`),
  KEY `idx_complaints_pack` (`packId`),
  CONSTRAINT `complaints_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `complaints_ibfk_2` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_complaints_pack` FOREIGN KEY (`packId`) REFERENCES `recharge_packs` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_complaints_transaction` FOREIGN KEY (`transactionId`) REFERENCES `payment_transactions` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaints`
--

LOCK TABLES `complaints` WRITE;
/*!40000 ALTER TABLE `complaints` DISABLE KEYS */;
INSERT INTO `complaints` VALUES (5,10000000,'ORDER',78,NULL,NULL,NULL,NULL,'OTHER','OTHER','hư','[\"https://res.cloudinary.com/dyefom7du/image/upload/v1796136093/storyverse_complaints/ex8djloi6bwimgodpdth.jpg\"]',NULL,'REJECTED',NULL,NULL,NULL,'Rất tiếc StoryVerse chưa thể chấp nhận khiếu nại do minh chứng cung cấp chưa thể hiện rõ tình trạng sản phẩm/kiện hàng lúc nhận. Nếu cần hỗ trợ thêm, vui lòng liên hệ CSKH kèm thông tin bổ sung.',10000000,'2026-12-01 18:50:56','2026-12-01 14:41:35','2026-12-01 18:50:56'),(6,10000000,'ORDER',76,NULL,NULL,NULL,NULL,'DAMAGED','REPLACE','ráchhhhhhhhh','[\"https://res.cloudinary.com/dyefom7du/image/upload/v1796151532/storyverse_complaints/ju4sjemopw1r7qdm3bzv.jpg\"]',NULL,'PENDING',NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-01 18:58:53','2026-12-01 18:58:53'),(7,10000000,'RECHARGE',NULL,113,'RC20261201100000009FBE',4,200000.00,'DEDUCTED_NO_COINS','ADD_COINS','tétsssssssssssss','[]',NULL,'RESOLVED','ADD_COINS',7300,'2026-12-01 20:00:12','StoryVerse đã đối soát thành công giao dịch nạp xu của bạn và tiến hành cộng bù Xu trực tiếp vào tài khoản. Xin lỗi bạn vì sự bất tiện này!',10000000,'2026-12-01 20:00:12','2026-12-01 19:59:33','2026-12-01 20:00:12');
/*!40000 ALTER TABLE `complaints` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','replied') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `admin_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30009 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES (30008,'123123','duongnguyennhatquang@gmail.com','123','123','replied','123','2026-12-01 14:39:59','2026-12-01 14:40:15');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `daily_comic_stats`
--

DROP TABLE IF EXISTS `daily_comic_stats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `daily_comic_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `comic_id` int NOT NULL,
  `view_date` date NOT NULL,
  `daily_view_count` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_comic_date` (`comic_id`,`view_date`),
  CONSTRAINT `daily_comic_stats_ibfk_1` FOREIGN KEY (`comic_id`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1605 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `daily_comic_stats`
--

LOCK TABLES `daily_comic_stats` WRITE;
/*!40000 ALTER TABLE `daily_comic_stats` DISABLE KEYS */;
INSERT INTO `daily_comic_stats` VALUES (1,5,'2025-11-18',6),(3,25,'2025-11-18',13),(5,26,'2025-11-18',2),(7,18,'2025-11-18',3),(11,20,'2025-11-18',7),(17,11,'2025-11-18',2),(19,4,'2025-11-18',3),(36,10,'2025-11-18',1),(38,23,'2025-11-18',1),(39,15,'2025-11-18',1),(40,4,'2025-11-19',1),(41,18,'2025-11-19',1),(42,23,'2025-11-19',1),(43,22,'2025-11-19',1),(44,20,'2025-11-19',1),(45,7,'2025-11-19',8),(53,8,'2025-11-19',2),(55,26,'2025-11-20',2),(56,16,'2025-11-20',34),(57,25,'2025-11-20',11),(61,15,'2025-11-20',1),(94,20,'2025-11-20',4),(98,8,'2025-11-20',9),(116,25,'2025-11-23',7),(123,6,'2025-11-23',2),(125,25,'2025-11-26',7),(132,11,'2025-11-27',2),(134,6,'2025-11-27',2),(136,20,'2025-11-27',4),(140,7,'2025-11-27',2),(142,24,'2025-11-27',2),(144,21,'2025-11-27',2),(146,9,'2025-11-27',2),(148,26,'2025-11-27',33),(181,16,'2025-11-27',4),(185,12,'2025-11-28',4),(189,26,'2025-11-28',9),(198,20,'2025-11-28',2),(200,25,'2025-11-28',4),(202,5,'2025-11-28',2),(204,22,'2025-11-28',2),(206,6,'2025-11-28',2),(208,17,'2025-11-28',20),(230,4,'2025-11-28',2),(232,4,'2025-11-29',2),(234,28,'2025-11-29',6),(240,29,'2025-11-29',9),(244,12,'2025-11-29',9),(248,11,'2025-11-29',10),(258,10,'2025-11-29',4),(262,9,'2025-11-29',5),(277,30,'2025-11-29',4),(281,33,'2025-11-29',2),(283,32,'2025-11-29',4),(287,34,'2025-11-29',2),(289,31,'2025-11-29',2),(291,16,'2025-11-29',2),(293,8,'2025-11-29',2),(295,7,'2025-11-30',2),(297,29,'2025-11-30',4),(301,17,'2025-12-01',21),(303,21,'2025-12-01',2),(305,22,'2025-12-01',2),(307,25,'2025-12-01',2),(309,8,'2025-12-01',20),(311,34,'2025-12-01',10),(322,28,'2025-12-01',14),(328,27,'2025-12-01',44),(362,9,'2025-12-01',23),(403,33,'2025-12-01',4),(413,30,'2025-12-01',6),(415,35,'2025-12-01',2),(417,29,'2025-12-01',2),(427,13,'2025-12-01',4),(439,12,'2025-12-01',20),(477,10,'2025-12-01',2),(479,9,'2025-12-02',22),(483,27,'2025-12-02',4),(495,8,'2025-12-02',20),(513,10,'2025-12-02',6),(521,16,'2025-12-02',2),(527,17,'2025-12-02',2),(531,21,'2025-12-02',2),(533,4,'2025-12-02',2),(535,26,'2025-12-02',2),(537,5,'2025-12-02',2),(539,22,'2025-12-02',2),(543,24,'2025-12-02',9),(554,24,'2025-12-03',8),(562,28,'2025-12-03',4),(564,25,'2025-12-03',4),(566,10,'2025-12-03',6),(568,5,'2025-12-03',22),(572,22,'2025-12-03',6),(578,18,'2025-12-03',13),(608,30,'2025-12-03',2),(610,13,'2025-12-03',2),(612,7,'2025-12-03',4),(625,30,'2025-12-04',8),(627,31,'2025-12-04',4),(629,25,'2025-12-04',2),(631,18,'2025-12-04',2),(633,16,'2025-12-04',2),(637,22,'2025-12-04',2),(643,8,'2025-12-04',4),(645,9,'2025-12-04',2),(647,19,'2025-12-04',2),(653,30,'2025-12-05',4),(657,16,'2025-12-05',2),(659,13,'2025-12-05',2),(661,19,'2025-12-05',9),(670,8,'2025-12-05',17),(687,6,'2025-12-05',9),(696,4,'2025-12-05',20),(716,15,'2025-12-05',2),(718,18,'2025-12-05',7),(725,16,'2025-12-06',2),(727,35,'2025-12-06',16),(739,14,'2025-12-06',4),(743,17,'2025-12-06',4),(747,8,'2025-12-06',2),(749,25,'2025-12-06',2),(751,5,'2025-12-06',36),(781,18,'2025-12-06',4),(795,4,'2025-12-06',2),(797,7,'2025-12-07',14),(799,4,'2025-12-07',6),(803,16,'2025-12-07',8),(817,35,'2025-12-07',20),(821,26,'2025-12-07',23),(858,34,'2025-12-07',5),(863,33,'2025-12-07',9),(868,32,'2025-12-07',4),(872,31,'2025-12-07',6),(876,30,'2025-12-07',6),(880,29,'2025-12-07',4),(884,11,'2025-12-07',6),(894,28,'2025-12-07',4),(898,27,'2025-12-07',4),(906,15,'2025-12-07',4),(910,14,'2025-12-07',8),(914,13,'2025-12-07',8),(926,12,'2025-12-07',4),(934,10,'2025-12-07',4),(938,9,'2025-12-07',5),(947,22,'2025-12-07',2),(949,23,'2025-12-07',2),(951,24,'2025-12-07',2),(953,25,'2025-12-07',2),(957,26,'2025-12-08',85),(961,35,'2025-12-08',10),(1045,25,'2025-12-08',2),(1047,10,'2025-12-08',2),(1051,4,'2025-12-08',5),(1056,7,'2025-12-08',7),(1058,8,'2025-12-08',7),(1060,13,'2025-12-08',2),(1062,30,'2025-12-08',2),(1069,27,'2025-12-08',2),(1081,26,'2025-12-09',6),(1087,25,'2025-12-09',8),(1095,19,'2025-12-09',5),(1097,24,'2025-12-09',6),(1103,4,'2025-12-09',2),(1105,27,'2025-12-09',26),(1106,19,'2026-09-18',8),(1108,17,'2026-09-18',2),(1110,21,'2026-09-18',2),(1118,18,'2026-09-18',2),(1120,8,'2026-11-27',14),(1132,30,'2026-11-27',2),(1136,18,'2026-11-27',8),(1142,25,'2026-11-27',2),(1146,21,'2026-11-27',2),(1148,5,'2026-11-27',6),(1154,35,'2026-11-27',4),(1158,4,'2026-11-27',4),(1162,24,'2026-11-27',2),(1164,8,'2026-11-30',6),(1170,8,'2026-12-01',2),(1172,4,'2026-12-01',289),(1198,21,'2026-12-01',13),(1200,9,'2026-12-01',6),(1202,35,'2026-12-01',26),(1204,26,'2026-12-01',12),(1208,17,'2026-12-01',4),(1511,33,'2026-12-01',2),(1513,6,'2026-12-01',10),(1534,24,'2026-12-02',5),(1539,25,'2026-12-02',4),(1543,35,'2026-12-02',4),(1547,26,'2026-12-02',35),(1555,4,'2026-12-02',10),(1592,5,'2026-12-02',13);
/*!40000 ALTER TABLE `daily_comic_stats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `event_christmas_history`
--

DROP TABLE IF EXISTS `event_christmas_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `event_christmas_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `rewardType` enum('coin','voucher','physical_comic','luck') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `rewardValue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_event` (`userId`),
  CONSTRAINT `fk_event_christmas_history_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=549 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `event_christmas_history`
--

LOCK TABLES `event_christmas_history` WRITE;
/*!40000 ALTER TABLE `event_christmas_history` DISABLE KEYS */;
INSERT INTO `event_christmas_history` VALUES (1,10000000,'coin','10','2025-12-04 11:55:34'),(2,10000000,'coin','50','2025-12-04 11:56:43'),(3,10000000,'coin','50','2025-12-04 11:56:49'),(4,10000000,'luck','0','2025-12-04 11:56:54'),(5,10000000,'coin','10','2025-12-04 11:57:15'),(6,10000000,'coin','10','2025-12-04 11:57:20'),(7,10000000,'luck','0','2025-12-04 12:21:02'),(8,10000000,'coin','10','2025-12-04 12:50:30'),(9,10000000,'luck','0','2025-12-04 13:03:43'),(10,10000000,'luck','0','2025-12-04 13:03:48'),(11,10000000,'coin','10','2025-12-04 13:21:21'),(12,10000000,'coin','10','2025-12-04 13:27:33'),(13,10000000,'coin','50','2025-12-04 13:27:40'),(14,10000000,'luck','0','2025-12-04 13:37:29'),(15,10000000,'luck','0','2025-12-04 13:37:35'),(16,10000000,'coin','10','2025-12-04 14:13:16'),(17,10000000,'coin','50','2025-12-04 14:13:21'),(18,10000000,'coin','10','2025-12-04 14:13:28'),(19,10000000,'coin','10','2025-12-04 14:13:33'),(20,10000000,'coin','10','2025-12-04 14:13:39'),(21,10000000,'coin','10 Xu','2025-12-04 14:49:45'),(22,10000000,'luck','May mắn','2025-12-04 14:53:31'),(23,10000000,'luck','May mắn','2025-12-04 15:09:36'),(24,10000000,'luck','May mắn','2025-12-04 15:10:11'),(25,10000000,'luck','May mắn','2025-12-04 15:28:33'),(26,10000000,'luck','May mắn','2025-12-04 15:28:50'),(27,10000000,'luck','May mắn','2025-12-04 15:29:01'),(28,10000000,'luck','May mắn','2025-12-04 15:29:15'),(29,10000000,'luck','May mắn','2025-12-04 15:29:31'),(30,10000000,'luck','May mắn','2025-12-04 15:31:28'),(31,10000000,'luck','May mắn','2025-12-04 15:31:37'),(32,10000000,'luck','May mắn','2025-12-04 15:31:43'),(33,10000000,'luck','May mắn','2025-12-04 15:36:57'),(34,10000000,'luck','May mắn','2025-12-04 15:37:25'),(35,10000000,'coin','50 Xu','2025-12-04 15:37:32'),(36,10000000,'luck','May mắn','2025-12-04 15:37:39'),(37,10000000,'luck','May mắn','2025-12-04 15:39:27'),(38,10000000,'luck','May mắn','2025-12-04 15:39:33'),(39,10000000,'luck','May mắn','2025-12-04 15:39:38'),(40,10000000,'luck','May mắn','2025-12-04 15:39:44'),(41,10000000,'luck','May mắn','2025-12-04 15:39:51'),(42,10000000,'luck','May mắn','2025-12-04 15:39:57'),(43,10000000,'luck','May mắn','2025-12-04 15:40:02'),(44,10000000,'luck','May mắn','2025-12-04 15:40:11'),(45,10000000,'luck','May mắn','2025-12-04 15:40:18'),(46,10000000,'luck','May mắn','2025-12-04 15:40:23'),(47,10000000,'luck','May mắn','2025-12-04 15:40:30'),(48,10000000,'coin','10 Xu','2025-12-04 15:40:36'),(49,10000000,'luck','May mắn','2025-12-04 15:41:00'),(50,10000000,'luck','May mắn','2025-12-04 15:41:06'),(51,10000000,'luck','May mắn','2025-12-04 15:41:19'),(52,10000000,'luck','May mắn','2025-12-04 15:41:25'),(53,10000000,'luck','May mắn','2025-12-04 15:42:14'),(54,10000000,'luck','May mắn','2025-12-04 15:42:20'),(55,10000000,'luck','May mắn','2025-12-04 15:42:25'),(56,10000000,'luck','May mắn','2025-12-04 15:42:31'),(57,10000000,'luck','May mắn','2025-12-04 15:42:38'),(58,10000000,'luck','May mắn','2025-12-04 15:42:48'),(59,10000000,'luck','May mắn','2025-12-04 15:48:54'),(60,10000000,'luck','May mắn','2025-12-04 15:49:02'),(61,10000000,'luck','May mắn','2025-12-04 15:49:08'),(62,10000000,'luck','May mắn','2025-12-04 15:49:13'),(63,10000000,'coin','10 Xu','2025-12-04 15:49:21'),(64,10000000,'luck','May mắn','2025-12-04 15:49:26'),(65,10000000,'luck','May mắn','2025-12-04 15:55:19'),(66,10000000,'luck','May mắn','2025-12-04 15:55:27'),(67,10000000,'luck','May mắn','2025-12-04 15:55:33'),(68,10000000,'luck','May mắn','2025-12-04 15:55:39'),(69,10000000,'luck','May mắn','2025-12-04 15:55:45'),(70,10000000,'luck','May mắn','2025-12-04 15:55:51'),(71,10000000,'luck','May mắn','2025-12-04 15:55:58'),(72,10000000,'coin','10 Xu','2025-12-04 15:56:05'),(73,10000000,'coin','10 Xu','2025-12-04 15:56:11'),(74,10000000,'luck','May mắn','2025-12-04 15:56:17'),(75,10000000,'luck','May mắn','2025-12-04 15:56:22'),(76,10000000,'luck','May mắn','2025-12-04 15:56:28'),(77,10000000,'luck','May mắn','2025-12-04 15:56:37'),(78,10000000,'luck','May mắn','2025-12-04 15:56:45'),(79,10000000,'luck','May mắn','2025-12-04 15:56:53'),(80,10000000,'luck','May mắn','2025-12-04 15:57:00'),(81,10000000,'luck','May mắn','2025-12-04 15:57:07'),(82,10000000,'luck','May mắn','2025-12-04 15:57:26'),(83,10000000,'luck','May mắn','2025-12-04 15:57:34'),(84,10000000,'luck','May mắn','2025-12-04 15:57:42'),(85,10000000,'coin','50 Xu','2025-12-04 15:57:48'),(86,10000000,'luck','May mắn','2025-12-04 15:58:30'),(87,10000000,'luck','May mắn','2025-12-04 15:58:35'),(88,10000000,'luck','May mắn','2025-12-04 15:58:41'),(89,10000000,'luck','May mắn','2025-12-04 15:58:47'),(90,10000000,'coin','10 Xu','2025-12-04 15:58:55'),(91,10000000,'luck','May mắn','2025-12-04 15:59:01'),(92,10000000,'luck','May mắn','2025-12-04 15:59:08'),(93,10000000,'luck','May mắn','2025-12-04 15:59:15'),(94,10000000,'luck','May mắn','2025-12-04 15:59:22'),(95,10000000,'luck','May mắn','2025-12-04 15:59:29'),(96,10000000,'luck','May mắn','2025-12-04 15:59:53'),(97,10000000,'luck','May mắn','2025-12-04 15:59:59'),(98,10000000,'luck','May mắn','2025-12-04 16:02:19'),(99,10000000,'luck','May mắn','2025-12-04 16:02:44'),(100,10000000,'luck','May mắn','2025-12-04 16:02:49'),(101,10000000,'luck','May mắn','2025-12-04 16:02:55'),(102,10000000,'luck','May mắn','2025-12-04 16:03:00'),(103,10000000,'luck','May mắn','2025-12-04 16:03:06'),(104,10000000,'luck','May mắn','2025-12-04 16:03:11'),(105,10000000,'luck','May mắn','2025-12-04 16:03:16'),(106,10000000,'coin','10 Xu','2025-12-04 16:03:23'),(107,10000000,'coin','500 Xu','2025-12-04 16:03:29'),(108,10000000,'coin','50 Xu','2025-12-04 16:05:48'),(109,10000000,'luck','May mắn','2025-12-04 16:08:46'),(110,10000000,'luck','May mắn','2025-12-04 16:08:58'),(111,10000000,'luck','May mắn','2025-12-04 16:09:07'),(112,10000000,'luck','May mắn','2025-12-04 16:09:15'),(113,10000000,'coin','10 Xu','2025-12-04 16:09:22'),(114,10000000,'luck','May mắn','2025-12-04 17:47:13'),(115,10000000,'luck','May mắn','2025-12-04 17:49:18'),(116,10000000,'coin','10 Xu','2025-12-04 17:49:24'),(117,10000000,'luck','May mắn','2025-12-04 17:49:35'),(118,10000000,'luck','May mắn','2025-12-04 17:49:41'),(119,10000000,'luck','May mắn','2025-12-04 17:49:49'),(120,10000000,'luck','May mắn','2025-12-04 17:49:55'),(121,10000000,'luck','May mắn','2025-12-04 17:50:02'),(122,10000000,'luck','May mắn','2025-12-04 17:50:09'),(123,10000000,'luck','May mắn','2025-12-04 17:50:16'),(124,10000000,'luck','May mắn','2025-12-04 17:50:22'),(125,10000000,'luck','May mắn','2025-12-04 17:50:28'),(126,10000000,'luck','May mắn','2025-12-04 17:50:35'),(127,10000000,'luck','May mắn','2025-12-04 17:50:41'),(128,10000000,'luck','May mắn','2025-12-04 17:50:47'),(129,10000000,'luck','May mắn','2025-12-04 17:50:54'),(130,10000000,'luck','May mắn','2025-12-04 17:51:01'),(131,10000000,'luck','May mắn','2025-12-04 17:51:07'),(132,10000000,'luck','May mắn','2025-12-04 17:51:13'),(133,10000000,'coin','50 Xu','2025-12-04 17:51:20'),(134,10000000,'luck','May mắn','2025-12-04 17:53:10'),(135,10000000,'coin','10 Xu','2025-12-04 17:53:16'),(136,10000000,'luck','May mắn','2025-12-04 17:53:23'),(137,10000000,'luck','May mắn','2025-12-04 17:53:28'),(138,10000000,'coin','10 Xu','2025-12-04 17:53:34'),(139,10000000,'luck','May mắn','2025-12-04 17:54:04'),(140,10000000,'luck','May mắn','2025-12-04 17:55:38'),(141,10000000,'luck','May mắn','2025-12-04 17:55:45'),(142,10000000,'coin','10 Xu','2025-12-04 17:55:52'),(143,10000000,'luck','May mắn','2025-12-04 17:55:59'),(144,10000000,'luck','May mắn','2025-12-04 17:56:05'),(145,10000000,'luck','May mắn','2025-12-04 18:00:13'),(146,10000000,'luck','May mắn','2025-12-04 18:00:19'),(147,10000000,'luck','May mắn','2025-12-04 18:00:26'),(148,10000000,'luck','May mắn','2025-12-04 18:00:32'),(149,10000000,'luck','May mắn','2025-12-04 18:00:37'),(150,10000000,'luck','May mắn','2025-12-04 18:00:43'),(151,10000000,'luck','May mắn','2025-12-04 18:00:49'),(152,10000000,'luck','May mắn','2025-12-04 18:00:55'),(153,10000000,'luck','May mắn','2025-12-04 18:04:36'),(154,10000000,'luck','May mắn','2025-12-04 18:04:50'),(155,10000000,'luck','May mắn','2025-12-04 18:04:56'),(156,10000000,'luck','May mắn','2025-12-04 18:05:02'),(157,10000000,'luck','May mắn','2025-12-04 18:05:08'),(158,10000000,'luck','May mắn','2025-12-04 18:05:13'),(159,10000000,'luck','May mắn','2025-12-04 18:05:19'),(160,10000000,'luck','May mắn','2025-12-04 18:05:24'),(161,10000000,'luck','May mắn','2025-12-04 18:05:30'),(162,10000000,'luck','May mắn','2025-12-04 18:05:36'),(163,10000000,'luck','May mắn','2025-12-04 18:05:41'),(164,10000000,'luck','May mắn','2025-12-04 18:05:47'),(165,10000000,'luck','May mắn','2025-12-04 18:05:52'),(166,10000000,'luck','May mắn','2025-12-04 18:05:58'),(167,10000000,'coin','50 Xu','2025-12-04 18:06:03'),(168,10000000,'coin','10 Xu','2025-12-04 18:31:38'),(169,10000000,'luck','May mắn','2025-12-04 18:33:02'),(170,10000000,'coin','10 Xu','2025-12-04 18:34:38'),(171,10000000,'luck','May mắn','2025-12-04 18:37:34'),(172,10000000,'luck','May mắn','2025-12-04 18:37:39'),(173,10000000,'luck','May mắn','2025-12-04 18:37:47'),(174,10000000,'luck','May mắn','2025-12-04 18:37:52'),(175,10000000,'luck','May mắn','2025-12-04 18:37:58'),(176,10000000,'luck','May mắn','2025-12-04 18:38:39'),(177,10000000,'coin','10 Xu','2025-12-04 18:39:36'),(178,10000000,'coin','50 Xu','2025-12-04 18:39:45'),(179,10000000,'coin','500 Xu','2025-12-04 18:40:46'),(180,10000000,'luck','May mắn','2025-12-04 18:41:06'),(181,10000000,'luck','May mắn','2025-12-04 18:41:13'),(182,10000000,'luck','May mắn','2025-12-04 18:41:19'),(183,10000000,'luck','May mắn','2025-12-04 18:41:41'),(184,10000000,'luck','May mắn','2025-12-04 18:41:47'),(185,10000000,'coin','10 Xu','2025-12-04 18:41:52'),(186,10000000,'luck','May mắn','2025-12-04 18:41:58'),(187,10000000,'luck','May mắn','2025-12-04 18:42:04'),(188,10000000,'luck','May mắn','2025-12-04 18:42:10'),(189,10000000,'coin','50 Xu','2025-12-04 18:42:15'),(190,10000000,'coin','500 Xu','2025-12-04 18:42:21'),(191,10000000,'luck','May mắn','2025-12-04 18:42:29'),(192,10000000,'luck','May mắn','2025-12-04 18:42:34'),(193,10000000,'luck','May mắn','2025-12-04 18:42:40'),(194,10000000,'luck','May mắn','2025-12-04 18:42:45'),(195,10000000,'luck','May mắn','2025-12-04 18:42:50'),(196,10000000,'luck','May mắn','2025-12-04 18:42:56'),(197,10000000,'luck','May mắn','2025-12-04 18:43:02'),(198,10000000,'luck','May mắn','2025-12-04 18:43:07'),(199,10000000,'luck','May mắn','2025-12-04 18:43:13'),(200,10000000,'luck','May mắn','2025-12-04 18:43:26'),(201,10000000,'luck','May mắn','2025-12-04 18:43:32'),(202,10000000,'luck','May mắn','2025-12-04 18:43:38'),(203,10000000,'luck','May mắn','2025-12-04 18:43:43'),(204,10000000,'luck','May mắn','2025-12-04 18:43:49'),(205,10000000,'luck','May mắn','2025-12-04 18:43:56'),(206,10000000,'luck','May mắn','2025-12-04 18:44:02'),(207,10000000,'luck','May mắn','2025-12-04 18:44:07'),(208,10000000,'luck','May mắn','2025-12-04 18:44:13'),(209,10000000,'coin','50 Xu','2025-12-04 18:44:20'),(210,10000000,'luck','May mắn','2025-12-04 18:44:26'),(211,10000000,'luck','May mắn','2025-12-04 18:44:33'),(212,10000000,'luck','May mắn','2025-12-04 18:44:50'),(213,10000000,'luck','May mắn','2025-12-04 18:45:10'),(214,10000000,'luck','May mắn','2025-12-04 18:45:16'),(215,10000000,'luck','May mắn','2025-12-04 18:45:23'),(216,10000000,'luck','May mắn','2025-12-04 18:45:29'),(217,10000000,'luck','May mắn','2025-12-04 18:45:34'),(218,10000000,'luck','May mắn','2025-12-04 18:45:51'),(219,10000000,'luck','May mắn','2025-12-04 18:45:57'),(220,10000000,'luck','May mắn','2025-12-04 18:46:03'),(221,10000000,'luck','May mắn','2025-12-04 18:47:25'),(222,10000000,'luck','May mắn','2025-12-04 18:47:32'),(223,10000000,'coin','50 Xu','2025-12-04 18:47:39'),(224,10000000,'coin','10 Xu','2025-12-04 18:52:02'),(225,10000000,'luck','May mắn','2025-12-04 18:52:56'),(226,10000000,'luck','May mắn','2025-12-04 18:53:02'),(227,10000000,'luck','May mắn','2025-12-04 18:53:08'),(228,10000000,'coin','50 Xu','2025-12-04 18:53:14'),(229,10000000,'luck','May mắn','2025-12-04 18:53:20'),(230,10000000,'luck','May mắn','2025-12-04 18:53:26'),(231,10000000,'coin','10 Xu','2025-12-04 18:53:33'),(232,10000000,'luck','May mắn','2025-12-04 18:53:39'),(233,10000000,'luck','May mắn','2025-12-04 18:53:44'),(234,10000000,'luck','May mắn','2025-12-04 18:53:50'),(235,10000000,'luck','May mắn','2025-12-04 18:53:55'),(236,10000000,'luck','May mắn','2025-12-04 18:54:00'),(237,10000000,'coin','50 Xu','2025-12-04 18:54:07'),(238,10000000,'coin','10 Xu','2025-12-04 18:54:13'),(239,10000000,'luck','May mắn','2025-12-04 18:54:19'),(240,10000000,'luck','May mắn','2025-12-04 18:54:24'),(241,10000000,'luck','May mắn','2025-12-04 18:54:30'),(242,10000000,'luck','May mắn','2025-12-04 18:54:35'),(243,10000000,'coin','10 Xu','2025-12-04 18:54:54'),(244,10000000,'luck','May mắn','2025-12-04 18:55:00'),(245,10000000,'luck','May mắn','2025-12-04 18:55:05'),(246,10000000,'luck','May mắn','2025-12-04 18:55:11'),(247,10000000,'luck','May mắn','2025-12-04 18:55:16'),(248,10000000,'luck','May mắn','2025-12-04 18:55:21'),(249,10000000,'coin','10 Xu','2025-12-04 18:55:26'),(250,10000000,'coin','10 Xu','2025-12-04 18:55:32'),(251,10000000,'luck','May mắn','2025-12-04 18:55:38'),(252,10000000,'luck','May mắn','2025-12-04 18:55:44'),(253,10000000,'luck','May mắn','2025-12-04 18:55:49'),(254,10000000,'luck','May mắn','2025-12-04 18:55:55'),(255,10000000,'coin','500 Xu','2025-12-04 18:56:01'),(256,10000000,'luck','May mắn','2025-12-04 18:56:06'),(257,10000000,'luck','May mắn','2025-12-04 18:56:25'),(258,10000000,'luck','May mắn','2025-12-04 18:56:31'),(259,10000000,'luck','May mắn','2025-12-04 18:56:38'),(260,10000000,'luck','May mắn','2025-12-04 18:56:45'),(261,10000000,'luck','May mắn','2025-12-04 18:56:51'),(262,10000000,'luck','May mắn','2025-12-04 18:56:57'),(263,10000000,'luck','May mắn','2025-12-04 18:57:52'),(264,10000000,'coin','10 Xu','2025-12-04 18:57:59'),(265,10000000,'coin','50 Xu','2025-12-04 18:58:05'),(266,10000000,'luck','May mắn','2025-12-04 18:58:13'),(267,10000000,'luck','May mắn','2025-12-04 18:58:19'),(268,10000000,'luck','May mắn','2025-12-04 18:58:24'),(269,10000000,'luck','May mắn','2025-12-04 18:58:30'),(270,10000000,'luck','May mắn','2025-12-04 18:58:36'),(271,10000000,'luck','May mắn','2025-12-04 18:58:42'),(272,10000000,'luck','May mắn','2025-12-04 18:58:49'),(273,10000000,'coin','10 Xu','2025-12-04 18:58:56'),(274,10000000,'luck','May mắn','2025-12-04 18:59:15'),(275,10000000,'luck','May mắn','2025-12-04 18:59:24'),(276,10000000,'luck','May mắn','2025-12-04 18:59:31'),(277,10000000,'luck','May mắn','2025-12-04 18:59:46'),(278,10000000,'luck','May mắn','2025-12-04 18:59:55'),(279,10000000,'luck','May mắn','2025-12-04 19:01:10'),(280,10000000,'luck','May mắn','2025-12-04 19:01:12'),(281,10000000,'luck','May mắn','2025-12-04 19:01:15'),(282,10000000,'luck','May mắn','2025-12-04 19:01:17'),(283,10000000,'luck','May mắn','2025-12-04 19:01:20'),(284,10000000,'luck','May mắn','2025-12-04 19:01:22'),(285,10000000,'luck','May mắn','2025-12-04 19:01:24'),(286,10000000,'luck','May mắn','2025-12-04 19:01:27'),(287,10000000,'luck','May mắn','2025-12-04 19:01:33'),(288,10000000,'luck','May mắn','2025-12-04 19:01:36'),(289,10000000,'luck','May mắn','2025-12-04 19:01:42'),(290,10000000,'coin','50 Xu','2025-12-04 19:01:54'),(291,10000000,'luck','May mắn','2025-12-04 19:02:17'),(292,10000000,'luck','May mắn','2025-12-04 19:02:40'),(293,10000000,'luck','May mắn','2025-12-05 02:14:26'),(294,10000000,'luck','May mắn','2025-12-05 02:14:32'),(295,10000000,'luck','May mắn','2025-12-05 02:14:40'),(296,10000000,'luck','May mắn','2025-12-05 02:14:46'),(297,10000000,'luck','May mắn','2025-12-05 02:14:52'),(298,10000000,'luck','May mắn','2025-12-05 02:14:58'),(299,10000000,'coin','10 Xu','2025-12-05 02:16:41'),(300,10000000,'luck','May mắn','2025-12-05 02:18:14'),(301,10000000,'luck','May mắn','2025-12-05 02:18:21'),(302,10000000,'luck','May mắn','2025-12-05 02:18:30'),(303,10000000,'luck','May mắn','2025-12-05 02:18:47'),(304,10000000,'luck','May mắn','2025-12-05 02:18:54'),(305,10000000,'luck','May mắn','2025-12-05 02:19:01'),(306,10000000,'luck','May mắn','2025-12-05 02:19:08'),(307,10000000,'luck','May mắn','2025-12-05 02:19:15'),(308,10000000,'luck','May mắn','2025-12-05 02:47:47'),(309,10000000,'luck','May mắn','2025-12-05 02:47:55'),(310,10000000,'luck','May mắn','2025-12-05 02:50:21'),(311,10000000,'coin','500 Xu','2025-12-05 02:50:42'),(312,10000000,'luck','May mắn','2025-12-05 02:51:37'),(313,10000000,'coin','10 Xu','2025-12-05 02:51:42'),(314,10000000,'luck','May mắn','2025-12-05 02:52:09'),(315,10000000,'luck','May mắn','2025-12-05 02:52:17'),(316,10000000,'luck','May mắn','2025-12-05 02:52:24'),(317,10000000,'luck','May mắn','2025-12-05 02:52:31'),(318,10000000,'luck','May mắn','2025-12-05 03:27:24'),(319,10000000,'luck','May mắn','2025-12-05 03:27:28'),(320,10000000,'luck','May mắn','2025-12-05 03:27:31'),(321,10000000,'luck','May mắn','2025-12-05 03:27:36'),(322,10000000,'coin','10 Xu','2025-12-05 03:27:40'),(323,10000000,'luck','May mắn','2025-12-05 04:19:27'),(324,10000000,'luck','May mắn','2025-12-05 04:19:33'),(325,10000000,'luck','May mắn','2025-12-05 04:19:37'),(326,10000000,'luck','May mắn','2025-12-05 04:19:42'),(327,10000000,'coin','500 Xu','2025-12-05 04:19:46'),(328,10000000,'coin','1 Xu','2025-12-05 04:29:22'),(329,10000000,'coin','6 Xu','2025-12-05 04:29:26'),(330,10000000,'coin','2,412 Xu','2025-12-05 04:29:29'),(331,10000000,'coin','51 Xu','2025-12-05 04:29:37'),(332,10000000,'coin','28 Xu','2025-12-05 04:29:40'),(333,10000000,'coin','58 Xu','2025-12-05 04:29:44'),(334,10000000,'coin','7 Xu','2025-12-05 04:29:47'),(335,10000000,'coin','5 Xu','2025-12-05 04:29:51'),(336,10000000,'coin','3 Xu','2025-12-05 04:29:57'),(337,10000000,'coin','5 Xu','2025-12-05 04:30:03'),(338,10000000,'coin','2 Xu','2025-12-05 04:30:12'),(339,10000000,'coin','2 Xu','2025-12-05 04:30:20'),(340,10000000,'coin','95 Xu','2025-12-05 04:30:23'),(341,10000000,'coin','2 Xu','2025-12-05 04:30:28'),(342,10000000,'coin','91 Xu','2025-12-05 04:30:32'),(343,10000000,'coin','1 Xu','2025-12-05 04:30:38'),(344,10000000,'coin','7 Xu','2025-12-05 04:31:42'),(345,10000000,'coin','4 Xu','2025-12-05 04:31:45'),(346,10000000,'coin','91 Xu','2025-12-05 04:31:48'),(347,10000000,'coin','8 Xu','2025-12-05 04:31:50'),(348,10000000,'coin','6 Xu','2025-12-05 04:31:53'),(349,10000000,'coin','9 Xu','2025-12-05 04:31:56'),(350,10000000,'coin','4 Xu','2025-12-05 04:34:19'),(351,10000000,'coin','7 Xu','2025-12-05 04:34:23'),(352,10000000,'coin','5 Xu','2025-12-05 04:35:22'),(353,10000000,'coin','7 Xu','2025-12-05 04:36:24'),(354,10000000,'coin','2,412 Xu','2025-12-05 04:36:28'),(355,10000000,'coin','3 Xu','2025-12-05 04:36:33'),(356,10000000,'coin','5 Xu','2025-12-05 04:36:36'),(357,10000000,'coin','8 Xu','2025-12-05 04:42:07'),(358,10000000,'coin','33 Xu','2025-12-05 04:42:11'),(359,10000000,'coin','77 Xu','2025-12-05 04:42:15'),(360,10000000,'coin','7 Xu','2025-12-05 04:42:19'),(361,10000000,'coin','9 Xu','2025-12-05 04:46:21'),(362,10000000,'coin','Wish-43','2025-12-05 04:46:26'),(363,10000000,'coin','7 Xu','2025-12-05 04:51:15'),(364,10000000,'coin','78 Xu','2025-12-05 04:53:31'),(365,10000000,'coin','2 Xu','2025-12-05 04:53:38'),(366,10000000,'coin','Wish-91','2025-12-05 04:53:54'),(367,10000000,'coin','Wish-86','2025-12-05 04:54:32'),(368,10000000,'coin','Wish-61','2025-12-05 04:54:38'),(369,10000000,'coin','2 Xu','2025-12-05 05:21:03'),(370,10000000,'coin','2,412 Xu','2025-12-05 05:31:58'),(371,10000000,'coin','3 Xu','2025-12-05 05:32:02'),(372,10000000,'coin','18 Xu','2025-12-05 05:35:56'),(373,10000000,'coin','953 Xu','2025-12-05 05:38:39'),(374,10000000,'coin','29 Xu','2025-12-05 05:38:45'),(375,10000000,'coin','59 Xu','2025-12-05 05:38:50'),(376,10000000,'coin','4 Xu','2025-12-05 05:38:55'),(377,10000000,'coin','6 Xu','2025-12-05 05:40:15'),(378,10000000,'coin','2 Xu','2025-12-05 05:40:18'),(379,10000000,'coin','7 Xu','2025-12-05 05:40:23'),(380,10000000,'coin','4 Xu','2025-12-05 05:42:49'),(381,10000000,'coin','7 Xu','2025-12-05 05:42:55'),(382,10000000,'coin','4 Xu','2025-12-05 05:42:59'),(383,10000000,'coin','4 Xu','2025-12-05 05:43:02'),(384,10000000,'coin','7 Xu','2025-12-05 05:43:06'),(385,10000000,'coin','3 Xu','2025-12-05 05:43:09'),(386,10000000,'coin','10 Xu','2025-12-05 05:43:12'),(387,10000000,'coin','3 Xu','2025-12-05 05:43:15'),(388,10000000,'coin','4 Xu','2025-12-05 05:43:17'),(389,10000000,'coin','6 Xu','2025-12-05 05:43:20'),(390,10000000,'coin','4 Xu','2025-12-05 05:43:22'),(391,10000000,'coin','1 Xu','2025-12-05 05:43:28'),(392,10000000,'coin','10 Xu','2025-12-05 05:43:33'),(393,10000000,'coin','8 Xu','2025-12-05 05:43:37'),(394,10000000,'coin','6 Xu','2025-12-05 05:43:39'),(395,10000000,'coin','8 Xu','2025-12-05 05:43:42'),(396,10000000,'coin','2 Xu','2025-12-05 05:43:45'),(397,10000000,'coin','6 Xu','2025-12-05 05:43:48'),(398,10000000,'coin','6 Xu','2025-12-05 05:43:50'),(399,10000000,'coin','6 Xu','2025-12-05 05:43:53'),(400,10000000,'coin','5 Xu','2025-12-05 05:43:55'),(401,10000000,'coin','5 Xu','2025-12-05 05:43:58'),(402,10000000,'coin','5 Xu','2025-12-05 05:44:01'),(403,10000000,'coin','5 Xu','2025-12-05 05:44:04'),(404,10000000,'coin','199 Xu','2025-12-05 05:44:11'),(405,10000000,'coin','9 Xu','2025-12-05 06:06:37'),(406,10000000,'coin','14 Xu','2025-12-05 06:08:08'),(407,10000000,'coin','6 Xu','2025-12-05 06:08:16'),(408,10000000,'coin','4 Xu','2025-12-05 06:08:20'),(409,10000000,'coin','869 Xu','2025-12-05 06:08:23'),(410,10000000,'coin','6 Xu','2025-12-05 06:08:26'),(411,10000000,'coin','20 Xu','2025-12-05 06:08:29'),(412,10000000,'coin','13 Xu','2025-12-05 06:08:33'),(413,10000000,'coin','1 Xu','2025-12-05 06:08:37'),(414,10000000,'coin','11 Xu','2025-12-05 06:08:40'),(415,10000000,'coin','17 Xu','2025-12-05 06:08:43'),(416,10000000,'coin','8 Xu','2025-12-05 06:08:49'),(417,10000000,'coin','729 Xu','2025-12-05 06:08:53'),(418,10000000,'coin','62 Xu','2025-12-05 06:08:56'),(419,10000000,'coin','8 Xu','2025-12-05 06:09:01'),(420,10000000,'coin','5 Xu','2025-12-05 06:09:05'),(421,10000000,'coin','3 Xu','2025-12-05 06:09:08'),(422,10000000,'coin','7 Xu','2025-12-05 06:09:11'),(423,10000000,'coin','9 Xu','2025-12-05 06:09:14'),(424,10000000,'coin','10 Xu','2025-12-05 06:09:18'),(425,10000000,'coin','16 Xu','2025-12-05 06:09:25'),(426,10000000,'coin','4 Xu','2025-12-05 06:09:30'),(427,10000006,'coin','Wish-45','2025-12-05 06:10:18'),(428,10000006,'coin','3 Xu','2025-12-05 06:10:43'),(429,10000006,'coin','10 Xu','2025-12-05 06:10:46'),(430,10000006,'coin','6 Xu','2025-12-05 06:10:50'),(431,10000006,'coin','8 Xu','2025-12-05 06:10:53'),(432,10000006,'coin','2 Xu','2025-12-05 06:34:04'),(433,10000006,'coin','20 Xu','2025-12-05 06:34:10'),(434,10000000,'coin','2 Xu','2025-12-05 09:30:35'),(435,10000000,'coin','Wish-46','2025-12-05 10:20:37'),(436,10000000,'coin','11 Xu','2025-12-05 12:25:18'),(437,10000000,'coin','20 Xu','2025-12-05 15:48:59'),(438,10000000,'coin','9 Xu','2025-12-05 15:49:03'),(439,10000000,'coin','3 Xu','2025-12-05 15:49:06'),(440,10000000,'coin','5 Xu','2025-12-05 15:49:10'),(441,10000000,'coin','8 Xu','2025-12-05 23:42:37'),(442,10000000,'coin','2 Xu','2025-12-05 23:42:46'),(443,10000000,'coin','1 Xu','2025-12-05 23:42:49'),(444,10000000,'coin','5 Xu','2025-12-05 23:42:55'),(445,10000000,'coin','1 Xu','2025-12-05 23:42:59'),(446,10000000,'coin','8 Xu','2025-12-06 08:08:00'),(447,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:07'),(448,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:11'),(449,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:14'),(450,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:17'),(451,10000000,'coin','8 Xu','2025-12-06 10:23:20'),(452,10000000,'coin','5 Xu','2025-12-06 10:23:23'),(453,10000000,'coin','2 Xu','2025-12-06 10:23:26'),(454,10000000,'coin','29 Xu','2025-12-06 10:23:29'),(455,10000000,'coin','3 Xu','2025-12-06 10:23:32'),(456,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:35'),(457,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:38'),(458,10000000,'luck','Chúc bạn may mắn lần sau!','2025-12-06 10:23:41'),(459,10000000,'coin','1 Xu','2025-12-06 10:30:30'),(460,10000000,'coin','9 Xu','2025-12-06 10:30:33'),(461,10000000,'coin','8 Xu','2025-12-06 10:30:36'),(462,10000000,'coin','7 Xu','2025-12-06 10:30:39'),(463,10000000,'coin','2 Xu','2025-12-06 10:30:42'),(464,10000000,'coin','903 Xu','2025-12-06 10:30:45'),(465,10000000,'coin','5 Xu','2025-12-06 10:30:48'),(466,10000000,'coin','7 Xu','2025-12-06 10:30:51'),(467,10000000,'coin','2 Xu','2025-12-06 10:30:54'),(468,10000000,'coin','3 Xu','2025-12-06 10:31:00'),(469,10000000,'coin','2 Xu','2025-12-06 10:31:03'),(470,10000000,'coin','18 Xu','2025-12-06 10:31:06'),(471,10000000,'coin','7 Xu','2025-12-06 10:31:09'),(472,10000000,'coin','19 Xu','2025-12-06 10:31:12'),(473,10000000,'coin','16 Xu','2025-12-06 10:31:15'),(474,10000000,'coin','10 Xu','2025-12-06 10:31:18'),(475,10000000,'coin','1 Xu','2025-12-06 10:31:21'),(476,10000000,'coin','2 Xu','2025-12-06 10:31:24'),(477,10000000,'coin','9 Xu','2025-12-06 10:31:27'),(478,10000000,'coin','6 Xu','2025-12-06 10:31:30'),(479,10000000,'coin','19 Xu','2025-12-06 10:31:33'),(480,10000000,'coin','6 Xu','2025-12-06 10:31:36'),(481,10000000,'coin','6 Xu','2025-12-06 10:31:39'),(482,10000000,'coin','11 Xu','2025-12-06 10:31:42'),(483,10000000,'coin','3 Xu','2025-12-06 10:31:45'),(484,10000000,'coin','11 Xu','2025-12-06 10:31:48'),(485,10000000,'coin','5 Xu','2025-12-06 10:31:51'),(486,10000000,'coin','7 Xu','2025-12-06 10:31:54'),(487,10000000,'coin','15 Xu','2025-12-06 10:31:57'),(488,10000000,'coin','12 Xu','2025-12-06 10:31:59'),(489,10000000,'coin','1 Xu','2025-12-06 10:32:02'),(490,10000000,'coin','1 Xu','2025-12-06 10:32:05'),(491,10000000,'coin','8 Xu','2025-12-06 10:32:08'),(492,10000000,'coin','19 Xu','2025-12-06 10:32:11'),(493,10000000,'coin','2 Xu','2025-12-06 10:32:14'),(494,10000000,'coin','6 Xu','2025-12-06 10:32:17'),(495,10000000,'coin','1 Xu','2025-12-06 10:32:20'),(496,10000000,'coin','14 Xu','2025-12-06 10:32:23'),(499,10000000,'voucher','GIFT0818M3CV','2025-12-06 10:35:30'),(500,10000000,'voucher','GIFT6432LOR1','2025-12-06 10:44:26'),(501,10000000,'voucher','GIFT954261KK','2025-12-06 10:44:29'),(502,10000000,'voucher','GIFT2579P7PC','2025-12-06 10:44:32'),(503,10000000,'voucher','GIFT67541OHE','2025-12-06 10:58:36'),(504,10000000,'coin','7 Xu','2025-12-06 10:58:53'),(505,10000000,'coin','Wish-90','2025-12-06 10:59:05'),(506,10000000,'coin','68 Xu','2025-12-06 11:11:06'),(507,10000000,'coin','1 Xu','2025-12-06 11:11:17'),(508,10000000,'coin','7 Xu','2025-12-06 11:11:21'),(509,10000000,'coin','9 Xu','2025-12-06 13:11:08'),(510,10000000,'coin','10 Xu','2025-12-07 05:45:55'),(511,10000000,'coin','19 Xu','2025-12-07 05:46:02'),(512,10000000,'coin','9 Xu','2025-12-07 05:46:08'),(513,10000000,'coin','8 Xu','2025-12-07 05:46:14'),(514,10000000,'coin','2 Xu','2025-12-07 05:46:17'),(515,10000000,'coin','Wish-88','2025-12-07 15:29:58'),(516,10000000,'coin','8 Xu','2025-12-07 15:30:06'),(517,10000000,'coin','1 Xu','2025-12-08 06:09:51'),(518,10000000,'coin','9 Xu','2025-12-08 06:09:55'),(519,10000000,'coin','15 Xu','2025-12-08 06:10:09'),(520,10000000,'coin','5 Xu','2025-12-08 06:10:12'),(521,10000000,'coin','18 Xu','2025-12-08 06:10:15'),(522,10000000,'coin','Wish-81','2025-12-08 19:37:09'),(523,10000000,'coin','8 Xu','2025-12-08 19:37:10'),(524,10000000,'coin','10 Xu','2025-12-08 19:37:13'),(525,10000000,'coin','7 Xu','2025-12-08 19:37:16'),(526,10000000,'coin','5 Xu','2025-12-08 21:41:52'),(527,10000000,'coin','10 Xu','2026-09-18 07:35:15'),(528,10000000,'coin','Wish-60','2026-09-18 07:41:19'),(529,10000000,'coin','4 Xu','2026-09-18 07:41:22'),(530,10000000,'coin','1 Xu','2026-09-18 07:41:27'),(531,10000000,'coin','7 Xu','2026-09-18 07:41:56'),(532,10000000,'coin','16 Xu','2026-09-18 07:41:59'),(533,10000000,'coin','4 Xu','2026-09-18 07:42:02'),(534,10000000,'coin','17 Xu','2026-09-18 07:42:05'),(535,10000000,'coin','1 Xu','2026-09-18 07:42:09'),(536,10000000,'coin','940 Xu','2026-09-18 07:42:12'),(537,10000000,'coin','2 Xu','2026-09-18 07:42:15'),(538,10000000,'coin','1 Xu','2026-09-18 07:42:18'),(539,10000000,'coin','1 Xu','2026-09-18 07:42:21'),(540,10000000,'coin','7 Xu','2026-09-18 07:42:24'),(541,10000012,'coin','9 Xu','2026-11-26 18:22:59'),(542,10000012,'coin','Wish-63','2026-11-26 18:23:05'),(543,10000000,'coin','20 Xu','2026-11-27 08:16:50'),(544,10000000,'coin','18 Xu','2026-11-30 18:09:12'),(545,10000000,'coin','98 Xu','2026-11-30 18:09:18'),(546,10000012,'coin','9 Xu','2026-11-30 22:21:53'),(547,10000000,'coin','Wish-125','2026-12-01 14:34:01'),(548,10000000,'coin','1 Xu','2026-12-01 14:34:06');
/*!40000 ALTER TABLE `event_christmas_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `event_christmas_wishes`
--

DROP TABLE IF EXISTS `event_christmas_wishes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `event_christmas_wishes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `content` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `event_christmas_wishes_ibfk_1` (`userId`),
  CONSTRAINT `event_christmas_wishes_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `event_christmas_wishes`
--

LOCK TABLES `event_christmas_wishes` WRITE;
/*!40000 ALTER TABLE `event_christmas_wishes` DISABLE KEYS */;
INSERT INTO `event_christmas_wishes` VALUES (9,10000000,'chúc bạn giáng sinh vui vẻ','2025-12-04 12:29:09'),(10,10000000,'chào mọi ngườiii','2025-12-04 12:51:54'),(22,10000000,'hi','2025-12-05 04:54:32'),(23,10000000,'111','2025-12-05 04:54:38'),(24,10000006,'hiiiii','2025-12-05 06:10:18'),(25,10000000,'12345678','2025-12-05 06:10:15'),(26,10000000,'ước gì có bồ :33','2025-12-05 10:20:37'),(27,10000000,':333','2025-12-06 10:59:05'),(28,10000000,'hi','2025-12-07 15:29:58'),(29,10000000,':3','2025-12-08 19:37:09'),(30,10000000,'hiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii','2026-09-18 07:41:19'),(31,10000012,'hi','2026-11-26 18:23:05'),(32,10000000,'hi','2026-12-01 14:34:01');
/*!40000 ALTER TABLE `event_christmas_wishes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flash_sale_items`
--

DROP TABLE IF EXISTS `flash_sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flash_sale_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `flashSaleId` int NOT NULL,
  `comicId` int NOT NULL,
  `salePrice` int NOT NULL,
  `quantityLimit` int NOT NULL DEFAULT '10',
  `soldQuantity` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `flash_sale_items_ibfk_1` (`flashSaleId`),
  KEY `flash_sale_items_ibfk_2` (`comicId`),
  CONSTRAINT `flash_sale_items_ibfk_1` FOREIGN KEY (`flashSaleId`) REFERENCES `flash_sales` (`id`) ON DELETE CASCADE,
  CONSTRAINT `flash_sale_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flash_sale_items`
--

LOCK TABLES `flash_sale_items` WRITE;
/*!40000 ALTER TABLE `flash_sale_items` DISABLE KEYS */;
INSERT INTO `flash_sale_items` VALUES (30,7,10,16000,10,18),(31,7,9,16000,10,25),(32,7,27,63200,10,16),(33,7,28,64000,10,15),(34,7,30,65440,10,15),(35,7,13,18000,10,5),(36,7,11,16000,10,5),(37,7,16,18000,10,2),(38,7,31,57600,10,0),(39,7,32,24000,10,1),(40,7,15,18000,10,1),(41,8,35,63120,10,0),(42,8,10,16000,10,0),(43,8,28,64000,10,0),(44,8,30,65440,10,0),(45,8,13,18000,10,0),(46,8,14,18000,10,0),(47,8,27,63200,10,0),(48,8,32,24000,10,0),(49,8,15,18000,10,0),(50,9,9,16000,9,2),(51,9,31,57600,10,0),(52,9,33,59600,9,0),(53,9,29,60000,9,0),(54,9,15,18000,9,0),(55,9,32,24000,8,0),(56,9,14,18000,8,0);
/*!40000 ALTER TABLE `flash_sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flash_sales`
--

DROP TABLE IF EXISTS `flash_sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flash_sales` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `startTime` datetime NOT NULL,
  `endTime` datetime NOT NULL,
  `status` enum('PENDING','ACTIVE','ENDED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flash_sales`
--

LOCK TABLES `flash_sales` WRITE;
/*!40000 ALTER TABLE `flash_sales` DISABLE KEYS */;
INSERT INTO `flash_sales` VALUES (7,'TEST','2025-12-02 03:30:00','2025-12-11 03:30:00','PENDING','2025-12-01 13:31:05'),(8,'test','2026-11-21 01:31:00','2026-11-30 01:31:00','PENDING','2026-11-26 18:32:41'),(9,'test','2026-12-01 20:47:35','2026-12-18 20:45:40','ENDED','2026-12-01 13:46:20');
/*!40000 ALTER TABLE `flash_sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genres` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (1,'Action',NULL),(2,'Adventure',NULL),(3,'AI',NULL),(4,'Anime',NULL),(5,'Chuyển Sinh',NULL),(6,'Cổ Đại',NULL),(7,'Cổ Trang',NULL),(8,'Comedy',NULL),(9,'Comic',NULL),(10,'Crossdress',NULL),(11,'Demons',NULL),(12,'Detective',NULL),(13,'Doujinshi',NULL),(14,'Drama',NULL),(16,'Ecchi',NULL),(17,'Fantasy',NULL),(18,'Gender Bender',NULL),(19,'Harem',NULL),(20,'Historical',NULL),(21,'Horror',NULL),(22,'Huyền Huyễn',NULL),(23,'Isekai',NULL),(24,'Josei',NULL),(25,'Magic',NULL),(26,'Manga',NULL),(27,'Manhua',NULL),(28,'Manhwa',NULL),(29,'Martial Arts',NULL),(30,'Mature',NULL),(31,'Mystery',NULL),(32,'Ngôn Tình',NULL),(33,'One Shot',NULL),(34,'Psychological',NULL),(35,'Romance',NULL),(36,'School Life',NULL),(37,'Sci-Fi',NULL),(38,'Seinen',NULL),(39,'Shoujo',NULL),(40,'Shoujo Ai',NULL),(41,'Shounen',NULL),(42,'Shounen Ai',NULL),(43,'Slice Of Life',NULL),(44,'Sports',NULL),(45,'Supernatural',NULL),(46,'Tragedy',NULL),(47,'Trọng Sinh',NULL),(48,'Truyện Màu',NULL),(49,'Webtoon',NULL),(50,'Xuyên Không',NULL),(51,'Yaoi',NULL),(52,'Yuri',NULL),(53,'Marvel Comics',NULL),(54,'DC Comics',NULL);
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `giftcodes`
--

DROP TABLE IF EXISTS `giftcodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `giftcodes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `coinReward` int DEFAULT '0',
  `expReward` int DEFAULT '0',
  `voucherId` int DEFAULT NULL,
  `usageLimit` int DEFAULT '1',
  `usedCount` int DEFAULT '0',
  `expiryDate` datetime DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_giftcodes_voucher` (`voucherId`),
  CONSTRAINT `fk_giftcodes_voucher` FOREIGN KEY (`voucherId`) REFERENCES `vouchers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `giftcodes`
--

LOCK TABLES `giftcodes` WRITE;
/*!40000 ALTER TABLE `giftcodes` DISABLE KEYS */;
INSERT INTO `giftcodes` VALUES (1,'TEST',5000,100,NULL,100,1,'2025-12-31 23:59:59',1,'2025-12-07 11:02:07'),(2,'DEMO27',50000,200,NULL,100,2,'2026-11-30 01:28:00',1,'2026-11-26 18:28:24'),(3,'WELCOMEDECEMBER',500,500,NULL,100,1,'2026-12-31 10:00:00',1,'2026-11-30 23:44:08');
/*!40000 ALTER TABLE `giftcodes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hashtags`
--

DROP TABLE IF EXISTS `hashtags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hashtags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `normalizedName` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_hashtags_normalizedName` (`normalizedName`),
  KEY `idx_hashtags_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hashtags`
--

LOCK TABLES `hashtags` WRITE;
/*!40000 ALTER TABLE `hashtags` DISABLE KEYS */;
INSERT INTO `hashtags` VALUES (1,'newbie','newbie','2026-11-30 21:00:39'),(2,'truyentranh','truyentranh','2026-11-30 21:00:39');
/*!40000 ALTER TABLE `hashtags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory_transactions`
--

DROP TABLE IF EXISTS `inventory_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `comicId` int NOT NULL,
  `type` enum('IMPORT','SALE','RESTORE','ADJUSTMENT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantityChange` int NOT NULL,
  `stockBefore` int NOT NULL,
  `stockAfter` int NOT NULL,
  `unitCost` decimal(15,2) DEFAULT NULL,
  `totalCost` decimal(15,2) DEFAULT NULL,
  `supplier` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `referenceType` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `referenceId` int DEFAULT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `createdBy` int DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_inv_tx_comic_created` (`comicId`,`createdAt`),
  KEY `idx_inv_tx_type_created` (`type`,`createdAt`),
  KEY `idx_inv_tx_ref` (`referenceType`,`referenceId`),
  KEY `idx_inv_tx_created_by` (`createdBy`),
  CONSTRAINT `fk_inventory_tx_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inventory_tx_user` FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory_transactions`
--

LOCK TABLES `inventory_transactions` WRITE;
/*!40000 ALTER TABLE `inventory_transactions` DISABLE KEYS */;
INSERT INTO `inventory_transactions` VALUES (1,30,'IMPORT',10,0,10,30000.00,300000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:13:17'),(2,9,'IMPORT',10,0,10,12000.00,120000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:13:30'),(3,27,'IMPORT',10,0,10,47500.00,475000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:13:48'),(4,13,'IMPORT',10,0,10,13500.00,135000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:13:56'),(5,10,'IMPORT',10,0,10,12000.00,120000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:13:59'),(6,32,'IMPORT',10,0,10,18000.00,180000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:00'),(7,15,'IMPORT',10,0,10,13500.00,135000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:01'),(8,29,'IMPORT',10,0,10,45000.00,450000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:02'),(9,14,'IMPORT',10,0,10,13500.00,135000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:04'),(10,28,'IMPORT',10,0,10,48000.00,480000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:05'),(11,11,'IMPORT',10,0,10,12000.00,120000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:07'),(12,12,'IMPORT',10,0,10,12000.00,120000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:08'),(13,16,'IMPORT',10,0,10,13500.00,135000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:10'),(14,33,'IMPORT',10,0,10,45000.00,450000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:17'),(15,31,'IMPORT',10,0,10,42500.00,425000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:23'),(16,34,'IMPORT',10,0,10,48500.00,485000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-11-30 19:14:26'),(17,34,'ADJUSTMENT',0,10,10,48500.00,0.00,NULL,'MANUAL',NULL,'Cập nhật giá nhập / ngưỡng cảnh báo tồn kho',10000000,'2026-11-30 19:14:40'),(18,9,'SALE',-1,10,9,12000.00,12000.00,NULL,'ORDER',76,'Xuất kho cho đơn COD #76',10000000,'2026-11-30 22:54:07'),(19,9,'SALE',-1,9,8,12000.00,12000.00,NULL,'ORDER',77,'Giữ kho cho đơn VNPAY #77',10000000,'2026-12-01 02:25:39'),(20,9,'RESTORE',1,8,9,12000.00,12000.00,NULL,'ORDER',77,'Khách hàng đã hủy giao dịch thanh toán.',10000000,'2026-12-01 02:25:45'),(21,9,'SALE',-2,9,7,12000.00,24000.00,NULL,'ORDER',78,'Xuất kho cho đơn COD #78',10000000,'2026-12-01 14:38:11'),(22,9,'IMPORT',10,7,17,12000.00,120000.00,NULL,'IMPORT_RECEIPT',NULL,'Nhập kho 10 cuốn',10000000,'2026-12-01 19:01:54'),(23,33,'SALE',-1,10,9,45000.00,45000.00,NULL,'ORDER',79,'Xuất kho cho đơn COD #79',10000000,'2026-12-01 21:05:59');
/*!40000 ALTER TABLE `inventory_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `newsletter_subscribers`
--

DROP TABLE IF EXISTS `newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscribers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `subscribedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_newsletter_email` (`email`),
  KEY `idx_newsletter_active` (`isActive`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `newsletter_subscribers`
--

LOCK TABLES `newsletter_subscribers` WRITE;
/*!40000 ALTER TABLE `newsletter_subscribers` DISABLE KEYS */;
INSERT INTO `newsletter_subscribers` VALUES (1,'23521278@gm.uit.edu.vn',1,'2026-11-30 19:49:19','2026-11-30 19:49:19');
/*!40000 ALTER TABLE `newsletter_subscribers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `type` enum('SYSTEM','ORDER','COMIC','COMMUNITY','RECHARGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYSTEM',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `referenceId` int DEFAULT NULL,
  `referenceType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `imageUrl` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_read` (`userId`,`isRead`),
  KEY `idx_notifications_user_created` (`userId`,`createdAt`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=133 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,10000000,'COMMUNITY','Tương tác mới','<b>duongnguyennhatquang</b> đã thích bài viết của bạn.',9,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1761774685/vrqbdqglccz0u5ms7v2b.png','2025-12-01 04:03:25'),(2,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công gói <b>1</b>. Tài khoản được cộng <b>550</b> xu.',1,'RECHARGE',1,NULL,'2025-12-01 04:04:29'),(3,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công gói <b>1</b>. Tài khoản được cộng <b>550</b> xu.',1,'RECHARGE',1,NULL,'2025-12-01 04:15:38'),(4,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công gói <b>1</b>. Tài khoản được cộng <b>550</b> xu.',1,'RECHARGE',1,NULL,'2025-12-01 04:18:14'),(8,10000000,'ORDER','Thanh toán thành công','Đơn hàng <b>#20</b> của bạn đã được thanh toán thành công.',20,'ORDER',1,NULL,'2025-12-01 04:41:51'),(9,10000000,'ORDER','Thanh toán thành công','Đơn hàng <b>#SV20251201212HZ5</b> của bạn đã được thanh toán thành công.',21,'ORDER',1,NULL,'2025-12-01 04:51:44'),(10,10000000,'ORDER','Thanh toán thành công','Đơn hàng <b>#SV2025120122IVP8</b> của bạn đã được thanh toán thành công.',22,'ORDER',1,NULL,'2025-12-01 07:54:25'),(11,10000000,'COMIC','Truyện mới cập nhật','Truyện <b>MINAMOTO-KUN MONOGATARI</b> vừa cập nhật Chapter <b>3</b>: ',8,'COMIC',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1761874442/storyverse_uploads/xvr4vck9j5jn3bis98cs.jpg','2025-12-01 12:59:05'),(12,10000000,'COMIC','Truyện mới cập nhật','Truyện <b>MINAMOTO-KUN MONOGATARI</b> vừa cập nhật Chapter <b>3</b>: ',8,'COMIC',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1761874442/storyverse_uploads/xvr4vck9j5jn3bis98cs.jpg','2025-12-01 12:59:58'),(13,10000000,'COMIC','Truyện mới cập nhật','Truyện <b>MINAMOTO-KUN MONOGATARI</b> vừa cập nhật Chapter <b>4</b>: ',8,'COMIC',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1761874442/storyverse_uploads/xvr4vck9j5jn3bis98cs.jpg','2025-12-01 13:04:51'),(14,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#35</b> đã được ghi nhận. Vui lòng thanh toán 20.000đ khi nhận hàng.',35,'ORDER',1,NULL,'2025-12-01 13:13:45'),(15,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#36</b> đã được ghi nhận. Vui lòng thanh toán 32.000đ khi nhận hàng.',36,'ORDER',1,NULL,'2025-12-01 13:33:12'),(16,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#37</b> đã được ghi nhận. Vui lòng thanh toán 16.000đ khi nhận hàng.',37,'ORDER',1,NULL,'2025-12-01 13:34:43'),(17,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#36</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',36,'ORDER',1,NULL,'2025-12-01 13:58:35'),(18,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#35</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',35,'ORDER',1,NULL,'2025-12-01 13:59:40'),(19,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#34</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',34,'ORDER',1,NULL,'2025-12-01 14:07:24'),(20,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#33</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',33,'ORDER',1,NULL,'2025-12-01 14:08:11'),(21,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#32</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',32,'ORDER',1,NULL,'2025-12-01 14:11:48'),(22,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#38</b> đã được ghi nhận. Vui lòng thanh toán 16.000đ khi nhận hàng.',38,'ORDER',1,NULL,'2025-12-01 14:19:40'),(23,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#38</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',38,'ORDER',1,NULL,'2025-12-01 14:19:49'),(24,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#39</b> đã được ghi nhận. Vui lòng thanh toán 126.400đ khi nhận hàng.',39,'ORDER',1,NULL,'2025-12-01 14:34:18'),(25,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#39</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',39,'ORDER',1,NULL,'2025-12-01 14:34:24'),(26,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#40</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',40,'ORDER',1,NULL,'2025-12-01 15:04:48'),(27,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#41</b> đã được ghi nhận. Vui lòng thanh toán 663.600đ khi nhận hàng.',41,'ORDER',1,NULL,'2025-12-01 15:14:18'),(28,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#41</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',41,'ORDER',1,NULL,'2025-12-01 15:14:24'),(29,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#40</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',40,'ORDER',1,NULL,'2025-12-01 15:30:03'),(30,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>#42</b> đã được ghi nhận. Vui lòng thanh toán 100.000đ khi nhận hàng.',42,'ORDER',1,NULL,'2025-12-01 15:30:27'),(31,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>#42</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',42,'ORDER',1,NULL,'2025-12-01 15:30:36'),(32,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120143MYRG</b> đã được ghi nhận. Vui lòng thanh toán 16.000đ khi nhận hàng.',43,'ORDER',1,NULL,'2025-12-01 15:34:42'),(33,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120143MYRG</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',43,'ORDER',1,NULL,'2025-12-01 15:34:49'),(34,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120244VDLP</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',44,'ORDER',1,NULL,'2025-12-02 06:10:32'),(35,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120244VDLP</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',44,'ORDER',1,NULL,'2025-12-02 06:10:49'),(36,10000000,'ORDER','Thanh toán thành công','Đơn hàng <b>#SV2025120245BJ5P</b> của bạn đã được thanh toán thành công.',45,'ORDER',1,NULL,'2025-12-02 16:34:30'),(37,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120246UMRL</b> đã được ghi nhận. Vui lòng thanh toán 16.000đ khi nhận hàng.',46,'ORDER',1,NULL,'2025-12-02 16:46:50'),(38,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120246UMRL</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',46,'ORDER',1,NULL,'2025-12-02 16:48:34'),(40,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV20251203486KT6</b> đã được ghi nhận. Vui lòng thanh toán 20.000đ khi nhận hàng.',48,'ORDER',1,NULL,'2025-12-02 17:18:53'),(41,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV20251203486KT6</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',48,'ORDER',1,NULL,'2025-12-02 17:19:07'),(44,10000000,'COMMUNITY','Tương tác mới','<b>duongnguyennhatquang</b> đã thích bài viết của bạn.',9,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:33'),(45,10000000,'COMMUNITY','Phản hồi mới','<b>duongnguyennhatquang</b> đã trả lời bình luận của bạn.',9,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:41'),(46,10000000,'COMMUNITY','Bình luận mới','<b>duongnguyennhatquang</b> đã bình luận về bài viết của bạn.',9,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:48'),(47,10000000,'COMMUNITY','Tương tác mới','<b>duongnguyennhatquang</b> đã thích bình luận của bạn.',9,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:50'),(48,10000000,'COMMUNITY','Tương tác mới','<b>duongnguyennhatquang</b> đã thích bài viết của bạn.',6,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:58'),(49,10000000,'COMMUNITY','Tương tác mới','<b>duongnguyennhatquang</b> đã thích bài viết của bạn.',8,'POST',1,'https://res.cloudinary.com/dyefom7du/image/upload/v1764722693/w4uzyzyhadoduh8lfuvj.png','2025-12-02 17:49:59'),(57,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV202512045235JQ</b> đã được ghi nhận. Vui lòng thanh toán 565.800đ khi nhận hàng.',52,'ORDER',1,NULL,'2025-12-04 08:30:32'),(58,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV202512045235JQ</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',52,'ORDER',1,NULL,'2025-12-04 08:30:45'),(59,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120453AINV</b> đã được ghi nhận. Vui lòng thanh toán 225.000đ khi nhận hàng.',53,'ORDER',1,NULL,'2025-12-04 14:56:16'),(60,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120454DLEV</b> đã được ghi nhận. Vui lòng thanh toán 20.000đ khi nhận hàng.',54,'ORDER',1,NULL,'2025-12-04 14:56:30'),(61,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120454DLEV</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',54,'ORDER',1,NULL,'2025-12-04 14:56:43'),(62,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120453AINV</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',53,'ORDER',1,NULL,'2025-12-04 14:56:45'),(63,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120455CD86</b> đã được ghi nhận. Vui lòng thanh toán 18.000đ khi nhận hàng.',55,'ORDER',1,NULL,'2025-12-04 15:00:11'),(64,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120455CD86</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',55,'ORDER',1,NULL,'2025-12-04 15:00:18'),(65,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120456ELX3</b> đã được ghi nhận. Vui lòng thanh toán 20.000đ khi nhận hàng.',56,'ORDER',1,NULL,'2025-12-04 15:22:52'),(66,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120456ELX3</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',56,'ORDER',1,NULL,'2025-12-04 15:23:01'),(67,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120557FUOX</b> đã được ghi nhận. Vui lòng thanh toán 90.000đ khi nhận hàng.',57,'ORDER',1,NULL,'2025-12-05 02:42:08'),(68,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120557FUOX</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',57,'ORDER',1,NULL,'2025-12-05 02:42:18'),(69,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV20251206594FSL</b> đã được ghi nhận. Vui lòng thanh toán 18.000đ khi nhận hàng.',59,'ORDER',1,NULL,'2025-12-06 12:44:48'),(70,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:30:13'),(71,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:33:49'),(72,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:37:19'),(73,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-06 13:37:24'),(74,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:38:23'),(75,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:39:44'),(76,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:40:44'),(77,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-06 13:41:18'),(78,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:52:23'),(79,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-06 13:52:31'),(80,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 13:53:03'),(81,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-06 13:53:06'),(82,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 14:00:22'),(83,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-06 14:00:35'),(84,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 14:00:58'),(85,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-06 14:15:28'),(86,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120760002L</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',60,'ORDER',1,NULL,'2025-12-07 11:38:40'),(87,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120760002L</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',60,'ORDER',1,NULL,'2025-12-07 11:38:47'),(88,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120761ELSY</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',61,'ORDER',1,NULL,'2025-12-07 11:39:09'),(89,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120761ELSY</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',61,'ORDER',1,NULL,'2025-12-07 11:39:17'),(90,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120762D64K</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',62,'ORDER',1,NULL,'2025-12-07 11:44:31'),(91,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120762D64K</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',62,'ORDER',1,NULL,'2025-12-07 11:44:38'),(92,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120763GOPD</b> đã được ghi nhận. Vui lòng thanh toán 48.000đ khi nhận hàng.',63,'ORDER',1,NULL,'2025-12-07 11:48:24'),(93,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120763GOPD</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',63,'ORDER',1,NULL,'2025-12-07 11:48:45'),(94,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120764W3XW</b> đã được ghi nhận. Vui lòng thanh toán 80.000đ khi nhận hàng.',64,'ORDER',1,NULL,'2025-12-07 11:59:50'),(95,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120765498O</b> đã được ghi nhận. Vui lòng thanh toán 60.000đ khi nhận hàng.',65,'ORDER',1,NULL,'2025-12-07 12:00:18'),(96,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120766S0JT</b> đã được ghi nhận. Vui lòng thanh toán 301.300đ khi nhận hàng.',66,'ORDER',1,NULL,'2025-12-07 12:29:08'),(97,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120766S0JT</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',66,'ORDER',1,NULL,'2025-12-07 12:55:11'),(98,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-07 14:07:08'),(99,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV20251206594FSL</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',59,'ORDER',1,NULL,'2025-12-07 14:11:19'),(100,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120767FUM3</b> đã được ghi nhận. Vui lòng thanh toán 78.900đ khi nhận hàng.',67,'ORDER',1,NULL,'2025-12-07 14:35:45'),(101,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-08 06:05:04'),(102,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-08 06:05:11'),(103,10000000,'ORDER','Thanh toán thành công','Đơn hàng <b>#SV2025120868ZZEI</b> của bạn đã được thanh toán thành công.',68,'ORDER',1,NULL,'2025-12-08 06:18:52'),(104,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120969KVTH</b> đã được ghi nhận. Vui lòng thanh toán 81.800đ khi nhận hàng.',69,'ORDER',1,NULL,'2025-12-08 17:21:16'),(105,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120969KVTH</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',69,'ORDER',1,NULL,'2025-12-08 17:21:28'),(106,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120970NHLP</b> đã được ghi nhận. Vui lòng thanh toán 79.000đ khi nhận hàng.',70,'ORDER',1,NULL,'2025-12-08 18:23:08'),(107,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120970NHLP</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',70,'ORDER',1,NULL,'2025-12-08 18:23:13'),(108,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2025-12-08 20:11:28'),(109,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2025-12-08 20:11:38'),(110,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120971W1QB</b> đã được ghi nhận. Vui lòng thanh toán 79.000đ khi nhận hàng.',71,'ORDER',1,NULL,'2025-12-08 20:15:41'),(111,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2025120972O4DJ</b> đã được ghi nhận. Vui lòng thanh toán 79.000đ khi nhận hàng.',72,'ORDER',1,NULL,'2025-12-08 20:16:08'),(112,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV20251209746AYJ</b> đã được ghi nhận. Vui lòng thanh toán 81.800đ khi nhận hàng.',74,'ORDER',1,NULL,'2025-12-08 21:40:33'),(113,10000000,'COMMUNITY','Tương tác mới','<b>Quang Dương Nguyễn Nhật</b> đã thích bài viết của bạn.',6,'POST',1,'https://lh3.googleusercontent.com/a/ACg8ocLHNQp7hY1XD12tOOJKeKIFBYFPED7wU_5SFpDPWaxjBecgKQ=s96-c','2026-11-26 18:11:14'),(114,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2025120767FUM3</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',67,'ORDER',1,NULL,'2026-11-26 18:26:44'),(115,10000000,'COMMUNITY','Tương tác mới','<b>Quang Dương Nguyễn Nhật</b> đã thích bài viết của bạn.',12,'POST',1,'https://lh3.googleusercontent.com/a/ACg8ocLHNQp7hY1XD12tOOJKeKIFBYFPED7wU_5SFpDPWaxjBecgKQ=s96-c','2026-11-27 07:58:49'),(116,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2026-11-29 18:18:44'),(117,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2026-11-29 18:19:11'),(118,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV2026113076BUK0</b> đã được ghi nhận. Vui lòng thanh toán 20.000đ khi nhận hàng.',76,'ORDER',1,NULL,'2026-11-30 22:54:07'),(119,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV2026113076BUK0</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',76,'ORDER',1,NULL,'2026-11-30 22:54:55'),(120,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công 7300 xu.',4,'RECHARGE',1,NULL,'2026-12-01 02:09:21'),(121,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công 45000 xu.',12,'RECHARGE',1,NULL,'2026-12-01 02:14:49'),(122,10000000,'ORDER','Thanh toán không thành công','Đơn hàng <b>#77</b> thanh toán thất bại (Khách hàng đã hủy giao dịch thanh toán.). Số lượng truyện đã được hoàn lại kho.',77,'ORDER',1,NULL,'2026-12-01 02:25:45'),(123,10000000,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công 45000 xu.',12,'RECHARGE',1,NULL,'2026-12-01 14:27:11'),(124,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV20261201787DYI</b> đã được ghi nhận. Vui lòng thanh toán 32.000đ khi nhận hàng.',78,'ORDER',1,NULL,'2026-12-01 14:38:11'),(125,10000000,'ORDER','Đơn hàng hoàn tất','Đơn hàng <b>SV20261201787DYI</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!',78,'ORDER',1,NULL,'2026-12-01 14:38:34'),(126,10000000,'SYSTEM','Hồ sơ','Ảnh đại diện của bạn đang chờ duyệt. Vui lòng đợi quản trị viên kiểm tra.',NULL,NULL,1,NULL,'2026-12-01 14:43:08'),(127,10000000,'SYSTEM','Hồ sơ','Avatar của bạn đã được thay đổi thành công!',NULL,NULL,1,NULL,'2026-12-01 14:45:17'),(128,10000000,'ORDER','Khiếu nại đang được xử lý','StoryVerse đã tiếp nhận và đang xác minh khiếu nại cho đơn hàng SV20261201787DYI.',78,'ORDER',1,NULL,'2026-12-01 18:48:03'),(129,10000000,'ORDER','Kết quả khiếu nại đơn hàng','Khiếu nại đơn hàng SV20261201787DYI không được chấp nhận. Nhấn để xem lý do chi tiết từ StoryVerse.',78,'ORDER',1,NULL,'2026-12-01 18:50:56'),(130,10000011,'RECHARGE','Nạp xu thành công','Bạn đã nạp thành công 20000 xu.',11,'RECHARGE',1,NULL,'2026-12-01 19:38:59'),(131,10000000,'RECHARGE','Khiếu nại nạp xu đã được cộng bù Xu','Khiếu nại nạp xu RC20261201100000009FBE đã được chấp nhận. Hệ thống đã cộng bù +7.300 Xu vào ví của bạn.',4,'RECHARGE',1,NULL,'2026-12-01 20:00:12'),(132,10000000,'ORDER','Đặt hàng thành công','Đơn hàng <b>SV20261201799YWE</b> đã được ghi nhận. Vui lòng thanh toán 74.500đ khi nhận hàng.',79,'ORDER',1,NULL,'2026-12-01 21:05:59');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orderId` int NOT NULL,
  `comicId` int NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(15,2) NOT NULL,
  `costPrice` decimal(15,2) NOT NULL DEFAULT '0.00',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `coverImageUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `orderId` (`orderId`),
  KEY `comicId` (`comicId`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=98 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,16,1,22500.00,0.00,'VOL.72 SHIN CẬU BÉ BÚT CHÌ','https://res.cloudinary.com/dyefom7du/image/upload/v1761877611/storyverse_uploads/pp1rbsj5ebwflr2lfbtz.png'),(3,3,9,1,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','https://res.cloudinary.com/dyefom7du/image/upload/v1761876493/storyverse_uploads/bcvbl9cpacoxuopwgae7.jpg'),(4,4,12,5,20000.00,0.00,'VOL.7 NOBITA VÀ BINH ĐOÀN NGƯỜI SẮT','https://res.cloudinary.com/dyefom7du/image/upload/v1761876795/storyverse_uploads/hr3eyd8xrwc6oahg2fjl.jpg'),(6,6,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ','https://res.cloudinary.com/dyefom7du/image/upload/v1764355582/storyverse_uploads/goqg57i86ihcs8rhy039.webp'),(8,8,32,10,30000.00,0.00,'Thanh Gươm Diệt Quỷ - Tập 10 - Người Và Quỷ','https://res.cloudinary.com/dyefom7du/image/upload/v1764356253/storyverse_uploads/xwg4u25lua6qj3gflnsd.webp'),(9,9,33,1,74500.00,0.00,'Khu Rừng Đom Đóm','https://res.cloudinary.com/dyefom7du/image/upload/v1764356434/storyverse_uploads/smgy4xcqjhqqjefbemm1.webp'),(10,10,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối','https://res.cloudinary.com/dyefom7du/image/upload/v1764355380/storyverse_uploads/g8qii8ejavyra6dd1gsh.webp'),(12,12,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối','https://res.cloudinary.com/dyefom7du/image/upload/v1764355380/storyverse_uploads/g8qii8ejavyra6dd1gsh.webp'),(13,13,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối','https://res.cloudinary.com/dyefom7du/image/upload/v1764355380/storyverse_uploads/g8qii8ejavyra6dd1gsh.webp'),(14,14,34,12,81000.00,0.00,'5 Centimet Trên Giây','https://res.cloudinary.com/dyefom7du/image/upload/v1764356733/storyverse_uploads/nri9dqypkivjtnz2ymwu.webp'),(15,15,15,5,22500.00,0.00,'VOL.22 SHIN CẬU BÉ BÚT CHÌ','https://res.cloudinary.com/dyefom7du/image/upload/v1761877579/storyverse_uploads/xy037zoadipoueah0rel.png'),(16,16,33,1,74500.00,0.00,'Khu Rừng Đom Đóm','https://res.cloudinary.com/dyefom7du/image/upload/v1764356434/storyverse_uploads/smgy4xcqjhqqjefbemm1.webp'),(17,17,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ','https://res.cloudinary.com/dyefom7du/image/upload/v1764355582/storyverse_uploads/goqg57i86ihcs8rhy039.webp'),(18,17,10,1,20000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN','https://res.cloudinary.com/dyefom7du/image/upload/v1761876527/storyverse_uploads/bfyi73ahw7ibzson7mje.jpg'),(19,17,11,1,20000.00,0.00,'VOL.5 NOBITA VÀ CHUYẾN PHIÊU LƯU VÀO XỨ QUỶ','https://res.cloudinary.com/dyefom7du/image/upload/v1761876738/storyverse_uploads/hdz60uanu54vfvsl0ig7.jpg'),(20,17,28,3,80000.00,0.00,'DRAGONBALL Z - CUỘC CHIẾN CỦA NHỮNG VỊ THẦN','https://res.cloudinary.com/dyefom7du/image/upload/v1764355140/storyverse_uploads/qjshhr8csomaygacavno.jpg'),(21,17,31,5,72000.00,0.00,'Your Name (Light Novel)','https://res.cloudinary.com/dyefom7du/image/upload/v1764355956/storyverse_uploads/dlo8dkawjtztc5sy9fmd.webp'),(22,17,35,4,78900.00,0.00,'Đứa con của thời tiết','https://res.cloudinary.com/dyefom7du/image/upload/v1764356853/storyverse_uploads/bwxsn73s91byayunhvp3.webp'),(23,17,14,5,22500.00,0.00,'VOL.7 SHIN CẬU BÉ BÚT CHÌ','https://res.cloudinary.com/dyefom7du/image/upload/v1761877525/storyverse_uploads/xitvcwygmpebgmnfcom8.png'),(24,17,13,3,22500.00,0.00,'VOL.1 SHIN CẬU BÉ BÚT CHÌ','https://res.cloudinary.com/dyefom7du/image/upload/v1761877501/storyverse_uploads/q5rlkgnuok4iy77zxlo5.png'),(25,17,27,3,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn','https://res.cloudinary.com/dyefom7du/image/upload/v1764353614/storyverse_uploads/dsnlwk9sjv0jmyzryfdy.jpg'),(31,20,9,1,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','https://res.cloudinary.com/dyefom7du/image/upload/v1761876493/storyverse_uploads/bcvbl9cpacoxuopwgae7.jpg'),(32,21,27,1,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn','https://res.cloudinary.com/dyefom7du/image/upload/v1764353614/storyverse_uploads/dsnlwk9sjv0jmyzryfdy.jpg'),(33,22,27,2,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn','https://res.cloudinary.com/dyefom7du/image/upload/v1764353614/storyverse_uploads/dsnlwk9sjv0jmyzryfdy.jpg'),(49,38,9,1,16000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(50,39,27,2,63200.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(51,40,9,3,16000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(52,41,27,10,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(53,42,9,6,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(54,43,10,1,16000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN',NULL),(55,44,10,3,16000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN',NULL),(56,45,28,1,64000.00,0.00,'DRAGONBALL Z - CUỘC CHIẾN CỦA NHỮNG VỊ THẦN',NULL),(57,46,10,1,16000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN',NULL),(59,48,10,1,20000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN',NULL),(62,51,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối',NULL),(63,51,30,7,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(64,52,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối',NULL),(65,52,30,7,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(66,53,29,3,75000.00,0.00,'Nobita và viện bảo tàng bảo bối',NULL),(67,54,9,1,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(68,55,16,1,18000.00,0.00,'VOL.72 SHIN CẬU BÉ BÚT CHÌ',NULL),(69,56,9,1,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(70,57,13,5,18000.00,0.00,'VOL.1 SHIN CẬU BÉ BÚT CHÌ',NULL),(71,58,16,1,18000.00,0.00,'VOL.72 SHIN CẬU BÉ BÚT CHÌ',NULL),(72,59,16,1,18000.00,0.00,'VOL.72 SHIN CẬU BÉ BÚT CHÌ',NULL),(73,60,10,3,20000.00,0.00,'VOL.4 NOBITA VÀ LÂU ĐÀI DƯỚI ĐÁY BIỂN',NULL),(74,61,9,3,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(75,62,9,3,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(76,63,9,3,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(77,64,11,5,16000.00,0.00,'VOL.5 NOBITA VÀ CHUYẾN PHIÊU LƯU VÀO XỨ QUỶ',NULL),(78,65,9,3,20000.00,0.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA',NULL),(79,66,14,1,22500.00,0.00,'VOL.7 SHIN CẬU BÉ BÚT CHÌ',NULL),(80,66,15,1,18000.00,0.00,'VOL.22 SHIN CẬU BÉ BÚT CHÌ',NULL),(81,66,28,1,80000.00,0.00,'DRAGONBALL Z - CUỘC CHIẾN CỦA NHỮNG VỊ THẦN',NULL),(82,66,29,1,75000.00,0.00,'Nobita và viện bảo tàng bảo bối',NULL),(83,66,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(84,66,32,1,24000.00,0.00,'Thanh Gươm Diệt Quỷ - Tập 10 - Người Và Quỷ',NULL),(85,67,35,1,78900.00,0.00,'Đứa con của thời tiết',NULL),(86,68,27,1,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(87,69,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(88,70,27,1,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(89,71,27,1,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(90,72,27,1,79000.00,0.00,'Thỏ Bảy Màu Và Những Người Nghĩ Nó Là Bạn',NULL),(91,73,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(92,74,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(93,75,30,1,81800.00,0.00,'Tân Nobita và Chuyến phiêu lưu vào xứ quỷ',NULL),(94,76,9,1,20000.00,12000.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','https://res.cloudinary.com/dyefom7du/image/upload/v1765060625/storyverse/comics/vol_1_chu_khung_long_cua_nobita/covers/lf8xizdirqwcihox9pz8.webp'),(95,77,9,1,20000.00,12000.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','https://res.cloudinary.com/dyefom7du/image/upload/v1765060625/storyverse/comics/vol_1_chu_khung_long_cua_nobita/covers/lf8xizdirqwcihox9pz8.webp'),(96,78,9,2,16000.00,12000.00,'VOL.1 CHÚ KHỦNG LONG CỦA NOBITA','https://res.cloudinary.com/dyefom7du/image/upload/v1765060625/storyverse/comics/vol_1_chu_khung_long_cua_nobita/covers/lf8xizdirqwcihox9pz8.webp'),(97,79,33,1,74500.00,45000.00,'Khu Rừng Đom Đóm','https://res.cloudinary.com/dyefom7du/image/upload/v1765059247/storyverse/comics/khu_rung_dom_dom/covers/zrximkeip7ekj3u3ljoc.webp');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `fullName` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `totalAmount` decimal(15,2) NOT NULL,
  `paymentMethod` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `stockReserved` tinyint(1) NOT NULL DEFAULT '0',
  `paymentFailureReason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expiresAt` datetime DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `idx_orders_user_created` (`userId`,`createdAt`),
  KEY `idx_orders_status_created` (`status`,`createdAt`),
  KEY `idx_orders_pending_expiry` (`status`,`paymentMethod`,`stockReserved`,`expiresAt`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,10000000,'Admin','+84787808010','undefined, Phường Mặc định, Quận Mặc định, TP Mặc định',22500.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-11-27 03:26:06'),(3,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-11-27 22:56:48'),(4,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',100000.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-11-28 10:21:30'),(6,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',71800.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-11-28 15:52:58'),(8,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',285000.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-11-28 19:05:42'),(9,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',59600.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:22:03'),(10,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',60000.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:31:08'),(12,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',60000.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:34:13'),(13,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',60000.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:38:45'),(14,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',957000.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:43:01'),(15,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',97500.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 11:52:49'),(16,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',54500.00,'VNPAY','PAID',0,NULL,NULL,'2025-11-29 12:15:14'),(17,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',1424400.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-01 03:29:52'),(20,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-01 04:41:34'),(21,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',79000.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-01 04:51:23'),(22,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',158000.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-01 07:54:08'),(38,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',16000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 14:19:40'),(39,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',126400.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 14:34:18'),(40,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 15:04:48'),(41,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',663600.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 15:14:18'),(42,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',100000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 15:30:27'),(43,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',16000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-01 15:34:42'),(44,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-02 06:10:32'),(45,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',64000.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-02 16:34:13'),(46,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',16000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-02 16:46:50'),(48,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-02 17:18:53'),(51,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',565800.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-12-04 08:30:19'),(52,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',565800.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-04 08:30:32'),(53,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',225000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-04 14:56:16'),(54,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-04 14:56:30'),(55,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',18000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-04 15:00:11'),(56,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-04 15:22:52'),(57,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',90000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-05 02:42:08'),(58,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',18000.00,'VNPAY','PENDING',0,NULL,NULL,'2025-12-06 12:44:32'),(59,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',18000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-06 12:44:47'),(60,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 11:38:40'),(61,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 11:39:09'),(62,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 11:44:31'),(63,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',48000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 11:48:24'),(64,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',80000.00,'COD','CANCELLED',0,NULL,NULL,'2025-12-07 11:59:50'),(65,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',60000.00,'COD','CANCELLED',0,NULL,NULL,'2025-12-07 12:00:18'),(66,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',301300.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 12:29:08'),(67,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',78900.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-07 14:35:45'),(68,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',79000.00,'VNPAY','PAID',0,NULL,NULL,'2025-12-08 06:16:28'),(69,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',81800.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-08 17:21:16'),(70,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',79000.00,'COD','COMPLETED',0,NULL,NULL,'2025-12-08 18:23:08'),(71,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',79000.00,'COD','PENDING',0,NULL,NULL,'2025-12-08 20:15:41'),(72,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',79000.00,'COD','PENDING',0,NULL,NULL,'2025-12-08 20:16:08'),(73,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',81800.00,'VNPAY','CANCELLED',0,NULL,NULL,'2025-12-08 21:40:02'),(74,10000000,'Admin','+84787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',81800.00,'COD','PENDING',0,NULL,NULL,'2025-12-08 21:40:32'),(75,10000012,'Quang Dương Nguyễn Nhật','123','123',81800.00,'VNPAY','CANCELLED',0,NULL,NULL,'2026-11-26 18:06:51'),(76,10000000,'Admin','0123456789','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'COD','COMPLETED',1,NULL,NULL,'2026-11-30 22:54:07'),(77,10000000,'Admin','0787808010','242, Xã Cà Nàng, Huyện Quỳnh Nhai, Tỉnh Sơn La',20000.00,'VNPAY','PAYMENT_FAILED',0,'Khách hàng đã hủy giao dịch thanh toán.','2026-12-01 09:40:39','2026-12-01 02:25:39'),(78,10000000,'Admin','0787880070','123, Phường Vĩnh Phúc, Quận Ba Đình, Thành phố Hà Nội',32000.00,'COD','COMPLETED',1,NULL,NULL,'2026-12-01 14:38:11'),(79,10000000,'Admin','0787808010','123, Phường Nghĩa Tân, Quận Cầu Giấy, Thành phố Hà Nội',74500.00,'COD','PENDING',1,NULL,NULL,'2026-12-01 21:05:59');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_transactions`
--

DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `orderId` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transactionCode` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(15,2) NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_transaction_code` (`transactionCode`),
  KEY `userId` (`userId`),
  KEY `idx_payment_tx_user_created` (`userId`,`createdAt`),
  KEY `idx_payment_tx_status` (`status`),
  CONSTRAINT `payment_transactions_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=120 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_transactions`
--

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
INSERT INTO `payment_transactions` VALUES (3,10000000,'27161254','SV2025112710000000BC00',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764234774445','2025-11-27 02:13:14'),(4,10000000,'27161254','SV20251127100000004CD0',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764234774445','2025-11-27 02:13:14'),(5,10000000,'27161846','SV2025112710000000CE2D',40000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764235126728','2025-11-27 02:19:15'),(6,10000000,'27161846','SV2025112710000000A987',40000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764235126728','2025-11-27 02:19:15'),(7,10000000,'27162351','SV20251127100000005DBB',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764235431592','2025-11-27 02:24:19'),(8,10000000,'27162351','SV20251127100000003F7D',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #ORD1764235431592','2025-11-27 02:24:19'),(9,10000000,'27172606','SV2025112710000000537C',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #1','2025-11-27 03:26:41'),(10,10000000,'27172606','SV202511271000000003D1',22500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #1','2025-11-27 03:26:41'),(11,10000000,'27172936','RC20251127100000009F26',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-11-27 03:29:56'),(12,10000000,'27172936','RC2025112710000000B232',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-11-27 03:29:56'),(13,10000000,'28125355','RC2025112810000000BAD0',50000.00,'SUCCESS','RECHARGE','Nạp gói 2: 1600 Xu','2025-11-27 22:54:32'),(14,10000000,'28125355','RC2025112810000000138E',50000.00,'SUCCESS','RECHARGE','Nạp gói 2: 1600 Xu','2025-11-27 22:54:32'),(15,10000000,'28125648','SV20251128100000004DBE',20000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #3','2025-11-27 22:57:20'),(16,10000000,'28125648','SV2025112810000000CB90',20000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #3','2025-11-27 22:57:20'),(17,10000000,'29002130','SV20251129100000001F6D',100000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #4','2025-11-28 10:22:08'),(18,10000000,'29002130','SV202511291000000090E5',100000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #4','2025-11-28 10:22:08'),(19,10000000,'29055258','SV20251129100000009BAF',71800.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #6','2025-11-28 15:53:36'),(20,10000000,'29055258','SV2025112910000000B41E',71800.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #6','2025-11-28 15:53:36'),(21,10000000,'29090543','SV2025112910000000FB4E',285000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #8','2025-11-28 19:06:36'),(22,10000000,'29090543','SV20251129100000002D67',285000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #8','2025-11-28 19:06:36'),(23,10000000,'2','RC202511291000000020XT',50000.00,'SUCCESS','RECHARGE','Nạp gói 2: 1600 Xu','2025-11-29 08:22:59'),(25,10000000,'9','SV2025112995PBM',59600.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #9','2025-11-29 11:23:14'),(27,10000000,'10','SV20251129107QWI',60000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #10','2025-11-29 11:31:52'),(29,10000000,'12','SV2025112912IE5X',60000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #12','2025-11-29 11:35:20'),(31,10000000,'13','SV2025112913RZ1M',60000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #13','2025-11-29 11:39:43'),(33,10000000,'14','SV2025112914QFLO',957000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #14','2025-11-29 11:43:48'),(35,10000000,'15','SV2025112915XOS8',97500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #15','2025-11-29 11:54:22'),(37,10000000,'16','SV20251129164K02',54500.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #16','2025-11-29 12:16:12'),(39,10000000,'17','SV2025120117F3W7',1424400.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #17','2025-12-01 03:30:21'),(41,10000000,'4','RC2025120110000000HY6Z',200000.00,'SUCCESS','RECHARGE','Nạp gói 4: 7300 Xu','2025-12-01 03:47:36'),(43,10000000,'1','RC20251201100000002B2A',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-12-01 03:51:41'),(45,10000000,'1','RC202512011000000044SV',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-12-01 04:04:29'),(47,10000000,'1','RC2025120110000000HCB8',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-12-01 04:15:38'),(49,10000000,'1','RC2025120110000000JV0P',20000.00,'SUCCESS','RECHARGE','Nạp gói 1: 550 Xu','2025-12-01 04:18:14'),(57,10000000,'20','SV2025120120SVW1',20000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #20','2025-12-01 04:41:51'),(59,10000000,'21','SV20251201212HZ5',79000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #21','2025-12-01 04:51:44'),(61,10000000,'22','SV2025120122IVP8',158000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #22','2025-12-01 07:54:25'),(66,10000000,'38','SV2025120138N5WC',16000.00,'SUCCESS','PURCHASE','Đặt hàng #38 (Thanh toán khi nhận hàng)','2025-12-01 14:19:40'),(67,10000000,'39','SV20251201392B38',126400.00,'SUCCESS','PURCHASE','Đặt hàng #39 (Thanh toán khi nhận hàng)','2025-12-01 14:34:18'),(68,10000000,'40','SV2025120140JU7I',48000.00,'SUCCESS','PURCHASE','Đặt hàng #40 (Thanh toán khi nhận hàng)','2025-12-01 15:04:48'),(69,10000000,'41','SV2025120141GI4G',663600.00,'SUCCESS','PURCHASE','Đặt hàng #41 (Thanh toán khi nhận hàng)','2025-12-01 15:14:18'),(70,10000000,'42','SV20251201421KIL',100000.00,'SUCCESS','PURCHASE','Đặt hàng #42 (Thanh toán khi nhận hàng)','2025-12-01 15:30:27'),(71,10000000,'43','SV2025120143MYRG',16000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120143MYRG (Thanh toán khi nhận hàng)','2025-12-01 15:34:42'),(72,10000000,'44','SV2025120244VDLP',48000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120244VDLP (Thanh toán khi nhận hàng)','2025-12-02 06:10:32'),(73,10000000,'45','SV2025120245BJ5P',64000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #45','2025-12-02 16:34:30'),(75,10000000,'46','SV2025120246UMRL',16000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120246UMRL (Thanh toán khi nhận hàng)','2025-12-02 16:46:50'),(78,10000000,'48','SV20251203486KT6',20000.00,'SUCCESS','PURCHASE','Đặt hàng SV20251203486KT6 (Thanh toán khi nhận hàng)','2025-12-02 17:18:53'),(84,10000000,'52','SV202512045235JQ',565800.00,'SUCCESS','PURCHASE','Đặt hàng SV202512045235JQ (Thanh toán khi nhận hàng)','2025-12-04 08:30:32'),(85,10000000,'53','SV2025120453AINV',225000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120453AINV (Thanh toán khi nhận hàng)','2025-12-04 14:56:16'),(86,10000000,'54','SV2025120454DLEV',20000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120454DLEV (Thanh toán khi nhận hàng)','2025-12-04 14:56:30'),(87,10000000,'55','SV2025120455CD86',18000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120455CD86 (Thanh toán khi nhận hàng)','2025-12-04 15:00:11'),(88,10000000,'56','SV2025120456ELX3',20000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120456ELX3 (Thanh toán khi nhận hàng)','2025-12-04 15:22:52'),(89,10000000,'57','SV2025120557FUOX',90000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120557FUOX (Thanh toán khi nhận hàng)','2025-12-05 02:42:08'),(90,10000000,'59','SV20251206594FSL',18000.00,'SUCCESS','PURCHASE','Đặt hàng SV20251206594FSL (Thanh toán khi nhận hàng)','2025-12-06 12:44:47'),(91,10000000,'60','SV2025120760002L',48000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120760002L (Thanh toán khi nhận hàng)','2025-12-07 11:38:40'),(92,10000000,'61','SV2025120761ELSY',48000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120761ELSY (Thanh toán khi nhận hàng)','2025-12-07 11:39:09'),(93,10000000,'62','SV2025120762D64K',48000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120762D64K (Thanh toán khi nhận hàng)','2025-12-07 11:44:31'),(94,10000000,'63','SV2025120763GOPD',48000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120763GOPD (Thanh toán khi nhận hàng)','2025-12-07 11:48:24'),(95,10000000,'64','SV2025120764W3XW',80000.00,'FAILED','PURCHASE','Đặt hàng SV2025120764W3XW (Thanh toán khi nhận hàng)','2025-12-07 11:59:50'),(96,10000000,'65','SV2025120765498O',60000.00,'FAILED','PURCHASE','Đặt hàng SV2025120765498O (Thanh toán khi nhận hàng)','2025-12-07 12:00:18'),(97,10000000,'66','SV2025120766S0JT',301300.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120766S0JT (Thanh toán khi nhận hàng)','2025-12-07 12:29:08'),(98,10000000,'67','SV2025120767FUM3',78900.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120767FUM3 (Thanh toán khi nhận hàng)','2025-12-07 14:35:45'),(99,10000000,'68','SV2025120868ZZEI',79000.00,'SUCCESS','PURCHASE','Thanh toán đơn hàng #68','2025-12-08 06:18:52'),(101,10000000,'69','SV2025120969KVTH',81800.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120969KVTH (Thanh toán khi nhận hàng)','2025-12-08 17:21:16'),(102,10000000,'70','SV2025120970NHLP',79000.00,'SUCCESS','PURCHASE','Đặt hàng SV2025120970NHLP (Thanh toán khi nhận hàng)','2025-12-08 18:23:08'),(103,10000000,'71','SV2025120971W1QB',79000.00,'PENDING','PURCHASE','Đặt hàng SV2025120971W1QB (Thanh toán khi nhận hàng)','2025-12-08 20:15:41'),(104,10000000,'72','SV2025120972O4DJ',79000.00,'PENDING','PURCHASE','Đặt hàng SV2025120972O4DJ (Thanh toán khi nhận hàng)','2025-12-08 20:16:08'),(105,10000000,'74','SV20251209746AYJ',81800.00,'PENDING','PURCHASE','Đặt hàng SV20251209746AYJ (Thanh toán khi nhận hàng)','2025-12-08 21:40:33'),(106,10000000,'76','SV2026113076BUK0',20000.00,'SUCCESS','PURCHASE','Đặt hàng SV2026113076BUK0 (Thanh toán khi nhận hàng)','2026-11-30 22:54:07'),(107,10000000,'4','RC2026120110000000ECT0',200000.00,'SUCCESS','RECHARGE','Nạp gói 4: 7300 Xu','2026-12-01 02:09:21'),(108,10000000,'11','RC2026120110000000MIAW',500000.00,'FAILED','RECHARGE','Nạp gói 11 thất bại: Khách hàng đã hủy giao dịch thanh toán.','2026-12-01 02:14:02'),(110,10000000,'12','RC2026120110000000XAY8',1000000.00,'SUCCESS','RECHARGE','Nạp gói 12: 45000 Xu','2026-12-01 02:14:49'),(111,10000000,'4','RC20261201100000008QYP',200000.00,'FAILED','RECHARGE','Nạp gói 4 thất bại: Khách hàng đã hủy giao dịch thanh toán.','2026-12-01 02:15:26'),(113,10000000,'4','RC20261201100000009FBE',200000.00,'FAILED','RECHARGE','Nạp gói 4 thất bại: Khách hàng đã hủy giao dịch thanh toán.','2026-12-01 02:16:44'),(115,10000000,'77','SV20261201771L81',20000.00,'FAILED','PURCHASE','Thanh toán đơn #77 thất bại: Khách hàng đã hủy giao dịch thanh toán.','2026-12-01 02:25:45'),(116,10000000,'12','RC2026120110000000KVII',1000000.00,'SUCCESS','RECHARGE','Nạp gói 12: 45000 Xu','2026-12-01 14:27:11'),(117,10000000,'78','SV20261201787DYI',32000.00,'SUCCESS','PURCHASE','Đặt hàng SV20261201787DYI (Thanh toán khi nhận hàng)','2026-12-01 14:38:11'),(118,10000011,'11','RC2026120110000011PQ1W',500000.00,'SUCCESS','RECHARGE','Nạp gói 11: 20000 Xu','2026-12-01 19:38:59'),(119,10000000,'79','SV20261201799YWE',74500.00,'PENDING','PURCHASE','Đặt hàng SV20261201799YWE (Thanh toán khi nhận hàng)','2026-12-01 21:05:59');
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `post_hashtags`
--

DROP TABLE IF EXISTS `post_hashtags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `post_hashtags` (
  `postId` int NOT NULL,
  `hashtagId` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`postId`,`hashtagId`),
  KEY `idx_post_hashtags_hashtagId_createdAt` (`hashtagId`,`createdAt`),
  CONSTRAINT `fk_post_hashtags_hashtag` FOREIGN KEY (`hashtagId`) REFERENCES `hashtags` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_post_hashtags_post` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `post_hashtags`
--

LOCK TABLES `post_hashtags` WRITE;
/*!40000 ALTER TABLE `post_hashtags` DISABLE KEYS */;
INSERT INTO `post_hashtags` VALUES (14,1,'2026-11-30 21:00:39'),(14,2,'2026-11-30 21:00:39');
/*!40000 ALTER TABLE `post_hashtags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `post_likes`
--

DROP TABLE IF EXISTS `post_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `post_likes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `postId` int NOT NULL,
  `userId` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_like` (`postId`,`userId`),
  KEY `post_likes_ibfk_2` (`userId`),
  CONSTRAINT `post_likes_ibfk_1` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `post_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `post_likes`
--

LOCK TABLES `post_likes` WRITE;
/*!40000 ALTER TABLE `post_likes` DISABLE KEYS */;
INSERT INTO `post_likes` VALUES (6,9,10000000,'2025-12-01 14:24:40'),(10,6,10000000,'2025-12-05 13:27:40'),(13,12,10000000,'2025-12-05 14:34:38'),(14,6,10000012,'2026-11-26 18:11:14'),(15,12,10000012,'2026-11-27 07:58:49');
/*!40000 ALTER TABLE `post_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `imageUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `posts_ibfk_1` (`userId`),
  KEY `idx_posts_created` (`createdAt`),
  CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES (6,10000000,'chào mọi người truyện này hay lắm','https://res.cloudinary.com/dyefom7du/image/upload/v1764534824/storyverse_uploads/o1snf3o26d9hzib1gu1u.jpg','2025-11-30 13:33:52','2025-11-30 13:33:52'),(9,10000000,'','https://res.cloudinary.com/dyefom7du/image/upload/v1764535449/storyverse_uploads/yml1mqnthn17galfowil.webp','2025-11-30 13:44:10','2025-11-30 13:44:10'),(12,10000000,'hiiii',NULL,'2025-12-05 14:15:15','2025-12-05 14:15:15'),(14,10000000,'em newbie đọc truyện gì ạ #newbie #truyentranh ',NULL,'2026-11-30 21:00:39','2026-11-30 21:00:39');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recharge_packs`
--

DROP TABLE IF EXISTS `recharge_packs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recharge_packs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `coins` int NOT NULL,
  `price` decimal(15,2) NOT NULL,
  `bonus` int DEFAULT '0',
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Tên gói (nếu có)',
  `isActive` tinyint(1) DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recharge_packs`
--

LOCK TABLES `recharge_packs` WRITE;
/*!40000 ALTER TABLE `recharge_packs` DISABLE KEYS */;
INSERT INTO `recharge_packs` VALUES (1,600,20000.00,45,NULL,1,'2025-11-28 14:50:12'),(2,1500,50000.00,100,NULL,1,'2025-11-28 14:50:12'),(3,3100,100000.00,300,NULL,1,'2025-11-28 14:50:12'),(4,6500,200000.00,800,NULL,1,'2025-11-28 14:50:12'),(11,17000,500000.00,3000,NULL,1,'2025-12-04 00:19:00'),(12,40000,1000000.00,5000,NULL,1,'2025-12-04 00:19:18');
/*!40000 ALTER TABLE `recharge_packs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reporterId` int NOT NULL,
  `targetId` int NOT NULL,
  `targetType` enum('POST','COMMENT','CHAT_MESSAGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `snapshotContent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `snapshotImage` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','RESOLVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `reports_ibfk_1` (`reporterId`),
  CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporterId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
INSERT INTO `reports` VALUES (8,10000000,10,'POST','Quấy rối','hi','https://res.cloudinary.com/dyefom7du/image/upload/v1764720999/storyverse_uploads/au8mslarvthno20thcg3.jpg','REJECTED','2025-12-02 17:18:23'),(11,10000000,11,'POST','Nội dung phản cảm','mọi người ơi truyện này khi nào có tập mới','https://res.cloudinary.com/dyefom7du/image/upload/v1764776935/storyverse_uploads/tl8jv6jruxnicbuuumau.webp','RESOLVED','2025-12-04 08:34:12'),(12,10000000,9,'POST','Nội dung phản cảm','','https://res.cloudinary.com/dyefom7du/image/upload/v1764535449/storyverse_uploads/yml1mqnthn17galfowil.webp','REJECTED','2025-12-05 11:49:14'),(13,10000000,9,'POST','Spam','','https://res.cloudinary.com/dyefom7du/image/upload/v1764535449/storyverse_uploads/yml1mqnthn17galfowil.webp','REJECTED','2025-12-05 11:59:31'),(15,10000000,81,'CHAT_MESSAGE','Quấy rối','hi',NULL,'REJECTED','2025-12-05 12:06:55'),(16,10000000,81,'CHAT_MESSAGE','Thông tin sai lệch','hi',NULL,'REJECTED','2025-12-05 12:18:15'),(17,10000000,9,'POST','Spam','','https://res.cloudinary.com/dyefom7du/image/upload/v1764535449/storyverse_uploads/yml1mqnthn17galfowil.webp','REJECTED','2025-12-08 06:05:51'),(18,10000000,12,'POST','Spam','hiiii',NULL,'REJECTED','2026-09-18 07:52:01'),(19,10000000,14,'POST','Nội dung phản cảm','em newbie đọc truyện gì ạ #newbie #truyentranh ',NULL,'PENDING','2026-12-01 14:39:26');
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `orderId` int DEFAULT NULL,
  `comicId` int NOT NULL,
  `rating` int DEFAULT NULL,
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `images` json DEFAULT NULL COMMENT 'Lưu mảng URL ảnh',
  `video` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Lưu URL video',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_order_review` (`userId`,`comicId`,`orderId`),
  KEY `comicId` (`comicId`),
  KEY `fk_reviews_order_new` (`orderId`),
  CONSTRAINT `fk_reviews_order_new` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_chk_1` CHECK (((`rating` >= 1) and (`rating` <= 5)))
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (4,10000000,NULL,4,3,'hay',NULL,NULL,'2025-10-30 08:41:45','2026-11-30 20:33:39'),(5,10000000,NULL,5,5,'hehee',NULL,NULL,'2025-10-30 09:30:41','2025-12-06 07:22:42'),(6,10000000,NULL,6,4,'cũng được',NULL,NULL,'2025-10-30 17:06:56','2025-11-29 07:57:35'),(7,10000000,NULL,7,3,'không thấy có ý nghĩa gì lắm',NULL,NULL,'2025-10-30 18:27:16','2025-11-29 07:57:35'),(8,10000000,NULL,8,5,'hay vãiiii ^^',NULL,NULL,'2025-10-30 18:47:19','2025-11-29 07:57:35'),(9,10000000,NULL,13,5,'thằng nhỏ bựa quá hahahahaha',NULL,NULL,'2025-10-30 19:28:43','2025-11-29 07:57:35'),(10,10000000,NULL,21,5,'hay',NULL,NULL,'2025-10-31 12:22:33','2025-11-29 07:57:35'),(11,10000000,NULL,20,5,'hay',NULL,NULL,'2025-11-07 07:21:33','2025-11-29 07:57:35'),(12,10000000,NULL,25,5,'thú vị ác',NULL,NULL,'2025-11-18 08:29:58','2025-11-29 07:57:35'),(13,10000000,NULL,15,5,'hay',NULL,NULL,'2025-11-18 09:56:50','2025-11-29 07:57:35'),(14,10000000,NULL,18,5,'1000',NULL,NULL,'2025-11-18 12:21:59','2025-11-29 07:57:35'),(15,10000000,NULL,23,4,'9/10',NULL,NULL,'2025-11-18 12:22:10','2025-11-29 07:57:35'),(16,10000000,NULL,22,5,'hayyy',NULL,NULL,'2025-11-18 12:22:57','2025-11-29 07:57:35'),(17,10000000,NULL,27,5,'hayyyyyyyyyyyyyyyyyyyyyy','[\"https://res.cloudinary.com/dyefom7du/image/upload/v1765243407/storyverse_reviews/csszzixigt8ryjou3bkr.png\"]',NULL,'2025-12-01 05:32:46','2025-12-08 18:23:28'),(20,10000000,NULL,9,5,'hay',NULL,NULL,'2025-12-04 01:04:23','2025-12-04 01:04:23'),(21,10000000,NULL,30,5,'hay nhaaaaaaaaaaaaaaaaa','[\"https://res.cloudinary.com/dyefom7du/image/upload/v1765241227/storyverse_reviews/jkl8aqdmda5bmpdeahp8.jpg\"]',NULL,'2025-12-08 17:47:09','2025-12-08 17:47:09');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schema_migrations`
--

DROP TABLE IF EXISTS `schema_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schema_migrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `version` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `executed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_schema_migrations_version` (`version`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schema_migrations`
--

LOCK TABLES `schema_migrations` WRITE;
/*!40000 ALTER TABLE `schema_migrations` DISABLE KEYS */;
INSERT INTO `schema_migrations` VALUES (1,'0001','0001_initial_schema.sql','f35e71ee48a4832bc742b324d4d24d91c9906a5b46ce11fd5f0299d30eb42c23','2026-11-30 18:03:53'),(2,'0002','0002_unify_collation_and_foreign_keys.sql','e6640bbf9dda81ae49d673244e2aac12729bec40d8f79569377e6d78da40c9fc','2026-11-30 18:06:21'),(3,'0003','0003_add_scale_indexes.sql','13cf960a2571e5978b92061a4430eae7020e25c1e18e23380dad586f72d816e3','2026-11-30 18:06:21'),(4,'0004','0004_add_bookmark_page_tracking.sql','9dc9f865423b447f3b0a9fff255616ba02dc6f4ef99d3b5aafa7ce84ac6835f4','2026-11-30 18:40:13'),(5,'0005','0005_add_inventory_and_order_stock_tracking.sql','15f3395f1a30126b1b6a8df9108473966d15d6099df58f32ff9f5f5119c64d16','2026-11-30 19:11:09'),(6,'0006','0006_add_newsletter_tables.sql','f47a101eeb2d9bc1484815d0d9f12bef3e4f1b822ac907e3a818f677ffb651fa','2026-11-30 19:48:22'),(7,'0007','0007_add_community_hashtags.sql','d1bea73d726d7c74dd6877aeeda2f3391d9e2557cafcd5274b4992823ada0ab6','2026-11-30 21:00:02'),(8,'0008','0008_add_reader_enhancements.sql','89d7b93e5e5bdeea51e7f366cf69327ac5c0db6b6a9fd17a9f714253fe3a172b','2026-12-01 00:51:17'),(9,'0009','0009_enhance_complaints_workflow.sql','cfae5752107d92639134e83c5f4a25359e667e025ad295dd0508b6b8c4409836','2026-12-01 18:47:44'),(10,'0010','0010_add_recharge_complaints.sql','a8f21ce62739e97cb6bcf0e5d35e7a9883a7596d1faf6eb45c9b5522f67ea111','2026-12-01 19:35:45');
/*!40000 ALTER TABLE `schema_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_bookmarks`
--

DROP TABLE IF EXISTS `user_bookmarks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_bookmarks` (
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `lastReadChapterId` int DEFAULT NULL,
  `lastReadPage` int unsigned NOT NULL DEFAULT '1',
  `totalPages` int unsigned NOT NULL DEFAULT '1',
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`userId`,`comicId`),
  KEY `comicId` (`comicId`),
  KEY `lastReadChapterId` (`lastReadChapterId`),
  KEY `idx_user_bookmarks_user_updated` (`userId`,`updatedAt`),
  CONSTRAINT `user_bookmarks_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_bookmarks_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_bookmarks_ibfk_3` FOREIGN KEY (`lastReadChapterId`) REFERENCES `chapters` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_bookmarks`
--

LOCK TABLES `user_bookmarks` WRITE;
/*!40000 ALTER TABLE `user_bookmarks` DISABLE KEYS */;
INSERT INTO `user_bookmarks` VALUES (10000000,4,50,1,16,'2026-12-01 14:56:48'),(10000000,5,52,1,12,'2026-12-01 21:57:08'),(10000000,6,54,1,38,'2026-12-01 15:04:35'),(10000000,21,65,1,66,'2026-12-01 02:27:43'),(10000000,26,70,14,19,'2026-12-01 19:19:42'),(10000011,4,50,2,16,'2026-12-01 14:29:30'),(10000011,21,65,1,66,'2026-12-01 14:27:49');
/*!40000 ALTER TABLE `user_bookmarks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_chapter_rewards`
--

DROP TABLE IF EXISTS `user_chapter_rewards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_chapter_rewards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `chapterId` int NOT NULL,
  `rewardDate` date NOT NULL,
  `expGained` decimal(10,2) NOT NULL DEFAULT '0.00',
  `coinsGained` int NOT NULL DEFAULT '0',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_chapter_reward_day` (`userId`,`chapterId`,`rewardDate`),
  KEY `idx_user_reward_date` (`userId`,`rewardDate`),
  KEY `fk_chapter_rewards_comic` (`comicId`),
  KEY `fk_chapter_rewards_chapter` (`chapterId`),
  CONSTRAINT `fk_chapter_rewards_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chapter_rewards_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chapter_rewards_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_chapter_rewards`
--

LOCK TABLES `user_chapter_rewards` WRITE;
/*!40000 ALTER TABLE `user_chapter_rewards` DISABLE KEYS */;
INSERT INTO `user_chapter_rewards` VALUES (1,10000011,4,50,'2026-12-01',16.00,5,'2026-12-01 00:56:47'),(2,10000000,4,51,'2026-12-01',5.00,5,'2026-12-01 00:58:22'),(3,10000011,4,51,'2026-12-01',5.00,5,'2026-12-01 00:58:38'),(4,10000000,4,50,'2026-12-01',16.00,5,'2026-12-01 01:04:53'),(5,10000000,21,65,'2026-12-01',25.00,5,'2026-12-01 02:27:32'),(6,10000000,26,70,'2026-12-02',19.00,5,'2026-12-01 19:13:42'),(7,10000000,5,52,'2026-12-02',12.00,5,'2026-12-01 21:55:12');
/*!40000 ALTER TABLE `user_chapter_rewards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_event_status`
--

DROP TABLE IF EXISTS `user_event_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_event_status` (
  `userId` int NOT NULL,
  `spins` int DEFAULT '0',
  `lastWishDate` date DEFAULT NULL,
  PRIMARY KEY (`userId`),
  CONSTRAINT `fk_event_status_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_event_status`
--

LOCK TABLES `user_event_status` WRITE;
/*!40000 ALTER TABLE `user_event_status` DISABLE KEYS */;
INSERT INTO `user_event_status` VALUES (10000000,10,'2026-12-01'),(10000001,0,NULL),(10000002,0,NULL),(10000003,1,NULL),(10000006,0,'2025-12-05'),(10000011,6,NULL),(10000012,5,'2026-11-27');
/*!40000 ALTER TABLE `user_event_status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_giftcode_usage`
--

DROP TABLE IF EXISTS `user_giftcode_usage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_giftcode_usage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `giftcodeId` int NOT NULL,
  `claimedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_code` (`userId`,`giftcodeId`),
  KEY `user_giftcode_usage_ibfk_2` (`giftcodeId`),
  CONSTRAINT `user_giftcode_usage_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_giftcode_usage_ibfk_2` FOREIGN KEY (`giftcodeId`) REFERENCES `giftcodes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_giftcode_usage`
--

LOCK TABLES `user_giftcode_usage` WRITE;
/*!40000 ALTER TABLE `user_giftcode_usage` DISABLE KEYS */;
INSERT INTO `user_giftcode_usage` VALUES (3,10000000,1,'2025-12-07 11:09:15'),(4,10000000,2,'2026-11-26 18:28:41'),(5,10000011,2,'2026-11-26 18:29:22'),(6,10000000,3,'2026-11-30 23:44:16');
/*!40000 ALTER TABLE `user_giftcode_usage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_library`
--

DROP TABLE IF EXISTS `user_library`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_library` (
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `purchasedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`userId`,`comicId`),
  KEY `comicId` (`comicId`),
  CONSTRAINT `user_library_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_library_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_library`
--

LOCK TABLES `user_library` WRITE;
/*!40000 ALTER TABLE `user_library` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_library` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_missions`
--

DROP TABLE IF EXISTS `user_missions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_missions` (
  `userId` int NOT NULL,
  `missionType` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `progress` int DEFAULT '0',
  `target` int DEFAULT '1',
  `isClaimed` tinyint(1) DEFAULT '0',
  `updatedAt` date NOT NULL,
  PRIMARY KEY (`userId`,`missionType`,`updatedAt`),
  CONSTRAINT `user_missions_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_missions`
--

LOCK TABLES `user_missions` WRITE;
/*!40000 ALTER TABLE `user_missions` DISABLE KEYS */;
INSERT INTO `user_missions` VALUES (10000000,'BUY_COMIC',1,1,1,'2025-12-04'),(10000000,'BUY_COMIC',1,1,1,'2025-12-05'),(10000000,'BUY_COMIC',2,1,1,'2025-12-07'),(10000000,'BUY_COMIC',9,1,1,'2025-12-08'),(10000000,'BUY_COMIC',6,1,1,'2025-12-09'),(10000000,'BUY_COMIC',3,1,1,'2026-12-01'),(10000000,'BUY_COMIC',1,1,1,'2026-12-02'),(10000000,'LOGIN',2,1,1,'2025-12-04'),(10000000,'LOGIN',12,1,1,'2025-12-05'),(10000000,'LOGIN',9,1,1,'2025-12-06'),(10000000,'LOGIN',11,1,1,'2025-12-07'),(10000000,'LOGIN',14,1,1,'2025-12-08'),(10000000,'LOGIN',10,1,1,'2025-12-09'),(10000000,'LOGIN',1,1,1,'2026-09-18'),(10000000,'LOGIN',4,1,1,'2026-11-27'),(10000000,'LOGIN',3,1,1,'2026-11-30'),(10000000,'LOGIN',14,1,1,'2026-12-01'),(10000000,'LOGIN',5,1,1,'2026-12-02'),(10000000,'READ_CHAPTER',1,3,0,'2025-12-05'),(10000003,'LOGIN',1,1,1,'2026-09-18'),(10000006,'LOGIN',1,1,1,'2025-12-05'),(10000010,'LOGIN',1,1,1,'2025-12-05'),(10000010,'LOGIN',1,1,1,'2025-12-06'),(10000010,'LOGIN',2,1,1,'2025-12-08'),(10000010,'READ_CHAPTER',2,3,0,'2025-12-06'),(10000011,'LOGIN',2,1,1,'2025-12-08'),(10000011,'LOGIN',5,1,1,'2025-12-09'),(10000011,'LOGIN',1,1,1,'2026-09-18'),(10000011,'LOGIN',2,1,1,'2026-11-27'),(10000011,'LOGIN',4,1,1,'2026-12-01'),(10000011,'LOGIN',2,1,1,'2026-12-02'),(10000011,'READ_CHAPTER',2,3,0,'2026-11-27'),(10000011,'READ_CHAPTER',1,3,0,'2026-12-01'),(10000012,'BUY_COMIC',1,1,1,'2026-11-27'),(10000012,'LOGIN',2,1,1,'2026-11-27'),(10000012,'LOGIN',2,1,1,'2026-12-01'),(10000012,'READ_CHAPTER',1,3,0,'2026-11-27');
/*!40000 ALTER TABLE `user_missions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_reading_notes`
--

DROP TABLE IF EXISTS `user_reading_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_reading_notes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `chapterId` int NOT NULL,
  `pageNumber` int unsigned NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reading_notes_user_chapter` (`userId`,`comicId`,`chapterId`,`pageNumber`),
  KEY `idx_reading_notes_user_updated` (`userId`,`updatedAt`),
  KEY `fk_reading_notes_comic` (`comicId`),
  KEY `fk_reading_notes_chapter` (`chapterId`),
  CONSTRAINT `fk_reading_notes_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reading_notes_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reading_notes_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_reading_notes`
--

LOCK TABLES `user_reading_notes` WRITE;
/*!40000 ALTER TABLE `user_reading_notes` DISABLE KEYS */;
INSERT INTO `user_reading_notes` VALUES (1,10000000,4,50,16,'hài','2026-12-01 01:07:41','2026-12-01 01:07:41');
/*!40000 ALTER TABLE `user_reading_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_reading_streaks`
--

DROP TABLE IF EXISTS `user_reading_streaks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_reading_streaks` (
  `userId` int NOT NULL,
  `currentStreak` int unsigned NOT NULL DEFAULT '0',
  `longestStreak` int unsigned NOT NULL DEFAULT '0',
  `lastReadDate` date DEFAULT NULL,
  `totalChaptersCompleted` int unsigned NOT NULL DEFAULT '0',
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`userId`),
  CONSTRAINT `fk_reading_streaks_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_reading_streaks`
--

LOCK TABLES `user_reading_streaks` WRITE;
/*!40000 ALTER TABLE `user_reading_streaks` DISABLE KEYS */;
INSERT INTO `user_reading_streaks` VALUES (10000000,2,2,'2026-12-02',5,'2026-12-01 21:55:12'),(10000011,1,1,'2026-12-01',2,'2026-12-01 00:58:38');
/*!40000 ALTER TABLE `user_reading_streaks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_unlocked_chapters`
--

DROP TABLE IF EXISTS `user_unlocked_chapters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_unlocked_chapters` (
  `userId` int NOT NULL,
  `chapterId` int NOT NULL,
  `unlockedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`userId`,`chapterId`),
  KEY `chapterId_idx` (`chapterId`),
  CONSTRAINT `fk_user_unlocked_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_unlocked_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_unlocked_chapters`
--

LOCK TABLES `user_unlocked_chapters` WRITE;
/*!40000 ALTER TABLE `user_unlocked_chapters` DISABLE KEYS */;
INSERT INTO `user_unlocked_chapters` VALUES (10000000,51,'2025-10-30 04:24:43'),(10000000,52,'2025-10-30 09:21:24'),(10000000,53,'2025-10-30 10:10:32'),(10000000,56,'2025-11-06 07:09:59'),(10000000,57,'2025-11-06 07:10:12'),(10000000,59,'2025-12-01 06:13:05'),(10000000,60,'2025-11-27 13:17:53'),(10000000,61,'2025-10-31 17:34:07'),(10000000,62,'2025-11-04 06:13:25'),(10000000,63,'2025-10-31 05:52:29'),(10000000,64,'2025-11-07 07:20:57'),(10000000,72,'2025-12-05 05:18:30'),(10000001,51,'2025-11-12 11:28:20'),(10000001,63,'2025-11-12 11:28:51'),(10000001,64,'2025-11-12 11:28:55'),(10000011,51,'2026-12-01 00:57:44'),(10000011,52,'2026-11-26 18:31:20'),(10000011,61,'2026-11-26 18:30:38'),(10000012,59,'2026-11-26 18:05:44');
/*!40000 ALTER TABLE `user_unlocked_chapters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_voucher_usage`
--

DROP TABLE IF EXISTS `user_voucher_usage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_voucher_usage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `voucherId` int NOT NULL,
  `usedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_voucher` (`userId`,`voucherId`),
  KEY `user_voucher_usage_ibfk_2` (`voucherId`),
  CONSTRAINT `user_voucher_usage_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_voucher_usage_ibfk_2` FOREIGN KEY (`voucherId`) REFERENCES `vouchers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_voucher_usage`
--

LOCK TABLES `user_voucher_usage` WRITE;
/*!40000 ALTER TABLE `user_voucher_usage` DISABLE KEYS */;
INSERT INTO `user_voucher_usage` VALUES (1,10000000,2,'2025-12-07 11:48:24');
/*!40000 ALTER TABLE `user_voucher_usage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_wishlist`
--

DROP TABLE IF EXISTS `user_wishlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_wishlist` (
  `userId` int NOT NULL,
  `comicId` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`userId`,`comicId`),
  KEY `comicId` (`comicId`),
  CONSTRAINT `user_wishlist_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_wishlist_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_wishlist`
--

LOCK TABLES `user_wishlist` WRITE;
/*!40000 ALTER TABLE `user_wishlist` DISABLE KEYS */;
INSERT INTO `user_wishlist` VALUES (3,4,'2025-11-18 09:28:38'),(3,5,'2025-10-31 12:20:57'),(3,6,'2025-10-31 12:21:52'),(3,17,'2025-11-27 13:18:02'),(3,20,'2025-11-15 11:56:32'),(3,21,'2025-10-31 12:22:25'),(3,23,'2025-11-04 22:34:45'),(10000000,4,'2026-12-01 14:27:24'),(10000000,5,'2026-12-01 14:51:45'),(10000000,6,'2026-12-01 14:52:44'),(10000000,7,'2026-12-01 14:52:23'),(10000000,9,'2025-12-01 15:30:21'),(10000000,10,'2026-12-01 14:51:43'),(10000000,18,'2026-11-27 07:43:58'),(10000000,21,'2026-11-27 07:43:57'),(10000000,27,'2025-12-08 17:22:38'),(10000012,18,'2026-11-26 18:18:22'),(10000012,19,'2026-11-26 18:18:22'),(10000012,21,'2026-11-26 18:18:23'),(10000012,30,'2026-11-26 18:18:52');
/*!40000 ALTER TABLE `user_wishlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('user','admin') COLLATE utf8mb4_unicode_ci DEFAULT 'user',
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fullName` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `coinBalance` int DEFAULT '1000',
  `lastDailyLogin` timestamp NULL DEFAULT '1999-12-31 17:00:00',
  `consecutiveLoginDays` int DEFAULT '0',
  `level` int DEFAULT '1',
  `exp` decimal(20,2) DEFAULT '0.00',
  `levelSystem` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'default',
  `addresses` json DEFAULT NULL,
  `avatarUrl` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT 'https://via.placeholder.com/150',
  `pendingAvatarUrl` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isBanned` tinyint(1) NOT NULL DEFAULT '0',
  `otpCode` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `otpExpires` datetime DEFAULT NULL,
  `resetPasswordToken` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `resetPasswordExpires` datetime DEFAULT NULL,
  `acc_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10000013 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (10000000,'admin@123','admin','$2b$10$PFSg.ddeMSoxXexgLqRaouvdbAVQqruXb8B.K.hC7o6Orl1LIneT6','Admin','+84787808010',1373001,'2026-12-01 18:51:22',3,22,1.00,'Ma Vương','[{\"id\": \"1764309380048\", \"city\": \"Tỉnh Sơn La\", \"ward\": \"Xã Cà Nàng\", \"district\": \"Huyện Quỳnh Nhai\", \"isDefault\": true, \"specificAddress\": \"242\"}, {\"id\": \"1764273609232\", \"city\": \"Thành phố Hà Nội\", \"ward\": \"Phường Vĩnh Phúc\", \"district\": \"Quận Ba Đình\", \"isDefault\": false, \"specificAddress\": \"123\"}, {\"id\": \"1764273724611\", \"city\": \"Thành phố Hà Nội\", \"ward\": \"Phường Nghĩa Tân\", \"district\": \"Quận Cầu Giấy\", \"isDefault\": false, \"specificAddress\": \"123\"}]','https://res.cloudinary.com/dyefom7du/image/upload/v1796136187/storyverse_avatars/vu7oyllcoatxsyriptrd.png',NULL,0,'892066','2026-12-01 02:58:15','6b80814df92294045ed4fefcfe7a5c1eb25408c95cbb31d34fde9ddf875edec8','2025-11-20 00:17:12','2025-11-18 09:39:32'),(10000001,'littleboy2k5@gmail.com','user','$2b$10$tQbjZHD0jP87pXLrccS05.WQ02jo04GzxO0tv7kxsp4g5cj45R3/C','littleboy2k5','',25685,'2025-12-02 17:40:15',1,10,36.98,'Pháp Sư','[{\"id\": \"default-1761758052341\", \"city\": \"TP Mặc định\", \"ward\": \"Phường Mặc định\", \"street\": \"123 Đường Mặc định\", \"district\": \"Quận Mặc định\", \"isDefault\": true}]','https://res.cloudinary.com/dyefom7du/image/upload/v1761774685/vrqbdqglccz0u5ms7v2b.png',NULL,0,NULL,NULL,NULL,NULL,'2025-10-18 09:39:32'),(10000002,'nhatquang@gmail.com','user','$2b$10$zPlf0pFQ4G48WBBpiEXi8uMzpCKNZw/MBAT.zqBayXd/PXwCblVE6','nhatquang','',1000,'1999-12-31 10:00:00',0,6,0.00,'Pháp Sư','[{\"id\": \"default-1761785338966\", \"city\": \"TP Mặc định\", \"ward\": \"Phường Mặc định\", \"street\": \"123 Đường Mặc định\", \"district\": \"Quận Mặc định\", \"isDefault\": true}]','https://res.cloudinary.com/dyefom7du/image/upload/v1761774685/vrqbdqglccz0u5ms7v2b.png',NULL,0,NULL,NULL,NULL,NULL,'2025-11-18 09:39:32'),(10000003,'23521278@gm.uit.edu.vnsd','user','$2b$10$KhuG9kzjb71U.VjTRDH4wu/3JEbfI1NJEAD.Le1hnO.wrmhMHw7Va','23521278','',1030,'2025-11-01 23:30:58',1,8,0.00,'Tinh Không','[{\"id\": \"default-1761786633825\", \"city\": \"TP Mặc định\", \"ward\": \"Phường Mặc định\", \"street\": \"123 Đường Mặc định\", \"district\": \"Quận Mặc định\", \"isDefault\": true}]','https://res.cloudinary.com/dyefom7du/image/upload/v1761774685/vrqbdqglccz0u5ms7v2b.png',NULL,0,NULL,NULL,NULL,NULL,'2025-11-18 09:39:32'),(10000006,'ledanh0111abc@gmail.com','user','$2b$10$WESLTt61LlkmhRcriHySbe9128aSv3nrqciF3cj8gfWWkvKOhs2ES','Lê Danh','',994,'1999-12-31 10:00:00',0,1,0.00,'Tinh Không','[]','https://lh3.googleusercontent.com/a/ACg8ocK9P1IsblUQb8poXLzFBwFK06kQcxNjbfpRH1drBlGB2KENYg=s96-c',NULL,0,NULL,NULL,NULL,NULL,'2025-12-02 15:21:38'),(10000011,'duongnguyennhatquang@gmail.com','user','$2b$10$HtoNTLQrJX8v6F0cLpdpMeK7maln7xyO.pT58XXAxT3lwpMqPZxGa','duongnguyennhatquang','',71015,'2026-11-26 17:45:31',1,6,31.44,'default','[]','defaultAvatar.webp',NULL,0,NULL,NULL,'f97cb89e953bc68f4ff898c765beb7a344cafb2338e023b29da86aee96de4bc2','2026-12-02 05:35:33','2025-12-07 13:09:01'),(10000012,'23521278@gm.uit.edu.vn','user','$2b$10$5PoSWcT7xN/bl//Y2oZ4JOmWJ4HAfh1CmRYscI5lgxYBqMG5.om4u','Quang Dương Nguyễn Nhật','',1136,'2026-11-30 19:56:40',1,1,1.00,'default','[{\"id\": \"1795716549923\", \"city\": \"Tỉnh Bắc Kạn\", \"ward\": \"Phường Đức Xuân\", \"district\": \"Thành Phố Bắc Kạn\", \"isDefault\": true, \"specificAddress\": \"123\"}]','https://lh3.googleusercontent.com/a/ACg8ocLHNQp7hY1XD12tOOJKeKIFBYFPED7wU_5SFpDPWaxjBecgKQ=s96-c',NULL,0,'734225','2026-12-01 02:58:41',NULL,NULL,'2026-11-26 18:04:37');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vouchers`
--

DROP TABLE IF EXISTS `vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vouchers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `discountType` enum('PERCENT','FIXED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PERCENT',
  `discountValue` decimal(15,2) NOT NULL,
  `minOrderValue` decimal(15,2) DEFAULT '0.00',
  `maxDiscountAmount` decimal(15,2) DEFAULT NULL,
  `startDate` datetime DEFAULT NULL,
  `endDate` datetime DEFAULT NULL,
  `usageLimit` int DEFAULT NULL,
  `usedCount` int DEFAULT '0',
  `isActive` tinyint(1) DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vouchers`
--

LOCK TABLES `vouchers` WRITE;
/*!40000 ALTER TABLE `vouchers` DISABLE KEYS */;
INSERT INTO `vouchers` VALUES (2,'STORYVERSE','PERCENT',20.00,40000.00,15000.00,'2025-11-29 05:54:00','2026-03-28 05:54:00',2000,6,1,'2025-11-28 15:54:58'),(3,'NEWBIE','FIXED',30000.00,80000.00,NULL,'2025-11-29 05:55:00','2025-12-31 05:55:00',100,1,1,'2025-11-28 15:55:34'),(4,'QZ','FIXED',20000.00,0.00,NULL,'2025-11-18 22:14:00','2025-11-30 22:14:00',1,1,0,'2025-11-29 12:14:48'),(5,'GIFT0818M3CV','FIXED',20000.00,0.00,NULL,'2025-12-06 17:35:00','2025-12-13 17:35:00',1,0,1,'2025-12-06 10:35:30'),(6,'GIFT6432LOR1','FIXED',40000.00,0.00,NULL,'2025-12-07 00:44:26','2025-12-14 00:44:26',1,0,1,'2025-12-06 10:44:26'),(7,'GIFT954261KK','FIXED',40000.00,0.00,NULL,'2025-12-07 00:44:30','2025-12-14 00:44:30',1,0,1,'2025-12-06 10:44:29'),(8,'GIFT2579P7PC','FIXED',10000.00,0.00,NULL,'2025-12-07 00:44:33','2025-12-14 00:44:33',1,0,1,'2025-12-06 10:44:32'),(10,'GIFT67541OHE','FIXED',20000.00,0.00,NULL,'2025-12-07 00:58:37','2025-12-14 00:58:37',1,0,1,'2025-12-06 10:58:36');
/*!40000 ALTER TABLE `vouchers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02  5:04:03
