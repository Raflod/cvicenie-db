-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Час створення: Гру 11 2026 р., 01:58
-- Версія сервера: 10.4.32-MariaDB
-- Версія PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База даних: `kniznica_db`
--

-- --------------------------------------------------------

--
-- Структура таблиці `knihy`
--

CREATE TABLE `knihy` (
  `id` int(11) NOT NULL,
  `nazov` varchar(180) DEFAULT NULL,
  `autor` varchar(120) DEFAULT NULL,
  `rok` int(11) NOT NULL,
  `cena` decimal(10,2) NOT NULL DEFAULT 0.00,
  `pocet_kusov` int(11) NOT NULL DEFAULT 3,
  `kategoria` varchar(50) NOT NULL DEFAULT 'Beletria'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп даних таблиці `knihy`
--

INSERT INTO `knihy` (`id`, `nazov`, `autor`, `rok`, `cena`, `pocet_kusov`, `kategoria`) VALUES
(1, 'Dula', 'Elina', 2028, 89.99, 4, 'Beletria'),
(2, 'Kolobok', 'SSSR', 1999, 1.00, 3, 'Beletria'),
(3, 'Lokomotiv', 'poliakova', 2019, 0.01, 4, 'Beletria'),
(4, 'Paladij', 'Lakusta', 1029, 190.23, 3, 'Beletria'),
(16, 'Hobit', 'J. R. R. Tolkien', 1937, 12.50, 4, 'Fantasy'),
(17, 'Pan prstenov', 'J. R. R. Tolkien', 1954, 24.90, 4, 'Fantasy'),
(18, 'Duna', 'Frank Herbert', 1965, 14.90, 2, 'Sci-Fi'),
(19, '1984', 'George Orwell', 1949, 9.90, 2, 'Sci-Fi');

-- --------------------------------------------------------

--
-- Структура таблиці `pouzivatelia`
--

CREATE TABLE `pouzivatelia` (
  `id` int(11) NOT NULL,
  `meno` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL UNIQUE,
  `heslo_hash` varchar(255) NOT NULL,
  `vytvoreny` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп даних таблиці `pouzivatelia`
--

INSERT INTO `pouzivatelia` (`id`, `meno`, `email`, `heslo_hash`, `vytvoreny`) VALUES
(1, 'Dmytro', 'oureska@gmail.com', '$2b$10$2x6Rm9Tn3.GVGYhk/hjEjuB68PM6ShGe5nA/.Cj9crzrFFvJ3zNEW', '2026-11-23 09:29:04'),
(2, 'Elinka', 'Elinka228666@gmail.com', '$2b$10$7UsthkPnzTtsWm.eXP2gqeiW.yPqjHSFK.2WU5efvaKxrihpZh5He', '2026-11-23 09:29:45'),
(3, 'Lakusta', 'Lakusta@gmail.com', '$2b$10$AyOs6xJ6.cAjZA.ZKP2/yumzI0wcogbpTbuKnWxm7ey7CQd1nkkqy', '2026-11-23 09:30:02'),
(4, 'Sierikov', 'xsierikov@stuba.sk', '$2b$10$P.z4SPw8y/CUgp5zvhzfgOH9d5kAbFMcNaOTwAd9kHbIz3ZGHLxbu', '2026-11-23 09:30:30');

-- --------------------------------------------------------

--
-- Структура таблиці `vypozicky`
--

CREATE TABLE `vypozicky` (
  `id` int(11) NOT NULL,
  `pouzivatel_id` int(11) NOT NULL,
  `kniha_id` int(11) NOT NULL,
  `datum_vypozicky` date NOT NULL,
  `vratena` tinyint(1) NOT NULL DEFAULT 0,
  `poznamka` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп даних таблиці `vypozicky`
--

INSERT INTO `vypozicky` (`id`, `pouzivatel_id`, `kniha_id`, `datum_vypozicky`, `vratena`, `poznamka`) VALUES
(8, 1, 3, '2026-11-30', 1, NULL),
(9, 1, 3, '2026-11-30', 1, NULL),
(10, 1, 3, '2026-11-30', 1, NULL),
(11, 1, 3, '2026-11-30', 1, NULL),
(12, 1, 2, '2026-12-11', 1, NULL),
(13, 1, 2, '2026-12-11', 1, NULL),
(14, 1, 1, '2026-12-11', 1, NULL),
(15, 1, 2, '2026-12-11', 1, NULL),
(16, 1, 3, '2026-12-11', 1, NULL);

--
-- Індекси збережених таблиць
--

--
-- Індекси таблиці `knihy`
--
ALTER TABLE `knihy`
  ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `vypozicky`
--
ALTER TABLE `vypozicky`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT для збережених таблиць
--

--
-- AUTO_INCREMENT для таблиці `knihy`
--
ALTER TABLE `knihy`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT для таблиці `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблиці `vypozicky`
--
ALTER TABLE `vypozicky`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
