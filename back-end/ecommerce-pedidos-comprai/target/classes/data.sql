INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-001','Fone Bluetooth Pulse','Som imersivo, conexão estável e até 30 horas de bateria.',189.90,239.90,'Eletrônicos','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',18,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-001');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-002','Smartwatch Active Pro','Acompanhe sua rotina, saúde e atividades com estilo.',329.90,399.90,'Eletrônicos','https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',12,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-002');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-003','Mochila Urban Everyday','Design minimalista, compartimento para notebook e tecido resistente.',159.90,NULL,'Acessórios','https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85',24,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-003');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-004','Garrafa Térmica 750ml','Conserva sua bebida na temperatura ideal durante o dia.',79.90,99.90,'Casa','https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85',31,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-004');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-005','Óculos Solar Horizon','Proteção UV e acabamento leve para acompanhar qualquer ocasião.',119.90,NULL,'Acessórios','https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85',16,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-005');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-006','Luminária de Mesa Aura','Iluminação aconchegante e design contemporâneo para seu espaço.',139.90,179.90,'Casa','https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85',9,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-006');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-007','Teclado Mecânico Compact','Digitação precisa, formato compacto e construção robusta.',249.90,NULL,'Eletrônicos','https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85',14,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-007');
INSERT INTO produtos (codigo,nome,descricao,preco,preco_anterior,categoria,imagem_url,estoque,ativo)
SELECT 'COMP-008','Kit Organizador Home','Peças versáteis para deixar sua casa prática e organizada.',89.90,109.90,'Casa','https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=85',27,TRUE
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE codigo='COMP-008');
